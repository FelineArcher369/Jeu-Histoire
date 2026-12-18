import { DurableObject } from 'cloudflare:workers';
import { MatchStore, matchReport, record } from './history.js';
import { hardwareCounters } from './hardware-counters.js';
import { act, createRoom, disconnect, join, nextAlarm, snapshot, tick } from './game.js';

const sites = new Set([
    'https://jeu-histoire-pearl.vercel.app',
    'https://jeu-histoire-baptistes-projects-b9a4eca5.vercel.app',
    'https://jeu-histoire-git-main-baptistes-projects-b9a4eca5.vercel.app'
]);
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const events = /^(visit|device|(start|finish)_(solo|team|online))$/;

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const origin = request.headers.get('Origin');
        const local = ['localhost','127.0.0.1'].includes(url.hostname);
        if (url.pathname === '/health') return Response.json({ ok: true });
        const matches = url.pathname === '/stats/matches';
        if ((url.pathname === '/stats' || matches) && request.method === 'GET') {
            if (!env.STATS_KEY || request.headers.get('Authorization') !== 'Bearer ' + env.STATS_KEY) {
                return new Response('Unauthorized', { status: 401 });
            }
            const metrics = env.METRICS.getByName('daily');
            const room = url.searchParams.get('room');
            const match = url.searchParams.get('match');
            if (matches && ((room !== null && !/^[A-HJ-NP-Z2-9]{6}$/.test(room))
                || (match !== null && !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(match))
                || (room && match))) return new Response('Invalid filter', { status: 400 });
            const data = matches ? await metrics.matches({ room, match }) : await metrics.read();
            return Response.json(data, { headers: { 'Cache-Control': 'no-store' } });
        }
        if (!sites.has(origin) && !(local && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin))) {
            return new Response('Forbidden', { status: 403 });
        }
        const metric = url.pathname.match(/^\/v4\/event\/([a-z_]+)$/);
        if (metric && events.test(metric[1]) && request.method === 'POST') {
            let categories;
            // Le rapport est distinct des visites. Les anciennes routes restent fermées.
            if (metric[1] === 'device') {
                if (!request.body) return new Response(null, { status: 400 });
                const data = new Uint8Array(1536);
                let size = 0;
                for await (const chunk of request.body) {
                    if (size + chunk.byteLength > data.length) return new Response(null, { status: 413 });
                    data.set(chunk, size);
                    size += chunk.byteLength;
                }
                try { categories = JSON.parse(new TextDecoder().decode(data.subarray(0, size))); }
                catch { return new Response(null, { status: 400 }); }
                if (!hardwareCounters(categories)) return new Response(null, { status: 400 });
            }
            await env.METRICS.getByName('daily').count(metric[1], categories);
            return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } });
        }
        const route = url.pathname.match(/^\/rooms\/(new|[A-HJ-NP-Z2-9]{6})$/);
        if (!route || request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
            return new Response('Not found', { status: 404 });
        }
        const create = route[1] === 'new';
        const code = create ? Array.from(crypto.getRandomValues(new Uint8Array(6)), n => alphabet[n % 32]).join('') : route[1];
        // Only the edge router can mark a socket as the room creator.
        const target = 'https://room/' + code + (create ? '?create' : '');
        return env.ROOMS.getByName(code).fetch(new Request(target, request));
    }
};

export class QuizRoom extends DurableObject {
    constructor(ctx, env) {
        super(ctx, env);
        ctx.blockConcurrencyWhile(async () => { this.room = await ctx.storage.get('room'); });
    }

    fetch(request) {
        const url = new URL(request.url);
        const [client, socket] = Object.values(new WebSocketPair());
        const create = url.searchParams.has('create');
        if ((!create && !this.room) || (create && this.room) || this.ctx.getWebSockets().length >= 10) {
            socket.accept();
            socket.close(4001, create ? 'Réessayez de créer un salon.' : 'Salon introuvable ou indisponible.');
        } else {
            this.ctx.acceptWebSocket(socket);
            socket.serializeAttachment({ code: url.pathname.slice(1), create });
            if (!this.room) this.ctx.storage.setAlarm(Date.now() + 15_000);
        }
        return new Response(null, { status: 101, webSocket: client });
    }

    webSocketMessage(socket, data) {
        const now = Date.now();
        if (typeof data !== 'string' || data.length > 512) return socket.close(4001, 'Message invalide.');
        let msg;
        try { msg = JSON.parse(data); } catch { return socket.close(4001, 'Message invalide.'); }
        const session = socket.deserializeAttachment();
        if (!msg || !session) return;
        if (this.room && nextAlarm(this.room) <= now) {
            tick(this.room, now);
            this.save(now);
            if (!this.room) return;
        }
        if (!session.key) {
            if (msg.type !== 'join' || !/^[a-f0-9]{32}$/.test(msg.key) || typeof msg.key !== 'string') {
                return socket.close(4001, 'Session invalide.');
            }
            if (session.create && !this.room) this.room = createRoom(session.code, msg, now);
            if (!this.room) return socket.close(4001, 'Salon expiré.');
            const error = join(this.room, msg.key, msg.name, now);
            if (error) return socket.close(4001, error);
            if (msg.withdrawHistory === true && this.room.phase !== 'finished') {
                delete this.room.players.find(p => p.key === msg.key).history;
            }
            for (const other of this.ctx.getWebSockets()) {
                if (other !== socket && other.deserializeAttachment()?.key === msg.key) {
                    other.serializeAttachment(null);
                    other.close(4002, 'Session ouverte dans un autre onglet.');
                }
            }
            socket.serializeAttachment({ key: msg.key });
        } else {
            const i = this.room?.players.findIndex(p => p.key === session.key);
            if (i == null || i < 0 || this.room.players[i].left) return;
            if (msg.type === 'leave') {
                socket.serializeAttachment(null);
                socket.close(1000, 'Départ');
                disconnect(this.room, session.key, now, true);
            } else if (!act(this.room, i, msg, now)) {
                const player = this.room.players[i];
                if (msg.type === 'answer' && player.history && this.room.phase === 'play') {
                    // Never record the raw payload of an invalid request.
                    record(this.room, player, 'rejected', now);
                    this.ctx.storage.put('room', this.room);
                }
                return;
            }
        }
        this.save(now);
    }

    webSocketClose(socket) {
        const key = socket.deserializeAttachment()?.key;
        socket.serializeAttachment(null);
        if (socket.readyState < 3) socket.close();
        if (!key || !this.room || this.room.phase === 'finished') return;
        const now = Date.now();
        tick(this.room, now);
        disconnect(this.room, key, now);
        this.save(now);
    }

    webSocketError(socket) { this.webSocketClose(socket); }

    async alarm() {
        const now = Date.now();
        const room = this.room;
        if (room?.archiveAt && room.archiveAt <= now && now < room.expires) {
            // Archive only after play ends, outside the critical path of a turn.
            const report = matchReport(room);
            if (report) {
                try {
                    await this.env.METRICS.getByName('daily').storeMatch(report);
                } catch {
                    // Reuse the same match ID on retry. Never postpone room cleanup.
                    this.ctx.storage.setAlarm(Math.min(room.expires, Date.now() + 10000));
                    return;
                }
            }
            delete room.archiveAt;
            for (const player of room.players) delete player.history;
            this.ctx.storage.put('room', room);
            this.ctx.storage.setAlarm(room.expires);
            return;
        }
        if (room) tick(room, now);
        this.save(now);
    }

    save(now) {
        if (!this.room || this.room.phase === 'expired' || !this.room.players.length) {
            this.room = null;
            this.ctx.storage.deleteAlarm();
            this.ctx.storage.deleteAll();
            for (const ws of this.ctx.getWebSockets()) ws.close(4001, 'Salon expiré.');
            return;
        }
        this.ctx.storage.put('room', this.room);
        this.ctx.storage.setAlarm(this.room.archiveAt ?? nextAlarm(this.room));
        for (const ws of this.ctx.getWebSockets()) {
            const key = ws.deserializeAttachment()?.key;
            const me = this.room.players.findIndex(p => p.key === key);
            if (me >= 0 && ws.readyState === 1) ws.send(JSON.stringify(snapshot(this.room, me, now)));
        }
    }
}

// Device counters and match history use separate tables with no shared identifier.
export class Metrics extends DurableObject {
    constructor(ctx, env) {
        super(ctx, env);
        this.sql = ctx.storage.sql;
        this.history = new MatchStore(ctx.storage);
        this.sql.exec('CREATE TABLE IF NOT EXISTS counts (day TEXT, event TEXT, total INTEGER, PRIMARY KEY(day, event))');
    }
    count(event, categories) {
        if (!events.test(event)) return;
        const counters = event === 'device' ? hardwareCounters(categories) : [];
        if (!counters) return;
        this.ctx.storage.transactionSync(() => {
            for (const key of [event, ...counters]) {
                this.sql.exec("INSERT INTO counts VALUES(date('now'), ?, 1) ON CONFLICT(day, event) DO UPDATE SET total = total + 1", key);
            }
        });
        this.cleanup();
    }
    storeMatch(report) {
        this.history.write(report);
        this.cleanup();
    }
    matches(filter) {
        this.prune();
        return this.history.read(filter);
    }
    prune() {
        this.sql.exec("DELETE FROM counts WHERE day < date('now', '-29 days')");
        this.history.prune(Date.now());
    }
    alarm() { this.cleanup(); }
    cleanup() {
        this.prune();
        const next = this.history.nextExpiry();
        if (next !== null || this.sql.exec('SELECT 1 FROM counts LIMIT 1').toArray().length) {
            this.ctx.storage.setAlarm(Math.min(next ?? Infinity, Date.now() + 86400000));
        }
    }
    read() {
        this.prune();
        return this.sql.exec('SELECT * FROM counts ORDER BY day DESC, event').toArray();
    }
}
