import '../quiz.js';
import { record, setHistory } from './history.js';

const { shuffle, team, themeStats, recordAnswer } = globalThis.Quiz;
const bank = globalThis.QUESTION_BANK;
const RECONNECT_MS = 45_000;

export function createRoom(code, settings, now) {
    return {
        code, phase: 'lobby', players: [], host: 0, expires: now + 20 * 60_000,
        theme: ['G1', 'H1', 'H2'].includes(settings.theme) ? settings.theme : 'all',
        duration: [300, 600, 900].includes(settings.duration) ? settings.duration : 600,
        autoAdvance: settings.autoAdvance === true,
        totalAsked: 0, activePlayerIndex: 0, themeStats: themeStats(), errors: [], deck: []
    };
}

export function join(room, key, name, now) {
    let player = room.players.find(p => p.key === key);
    if (player) {
        if (player.left) return 'Votre équipe a quitté la partie.';
        record(room, player, 'reconnect', now);
        player.offlineUntil = null;
        resume(room, now);
        return;
    }
    if (room.phase !== 'lobby') return 'Cette partie a déjà commencé.';
    if (room.players.length >= 4) return 'Salon complet (4 équipes).';
    const label = String(name ?? '').replace(/[\p{Cc}\p{Cf}<>]/gu, '').trim().slice(0, 20);
    if (label && room.players.some(p => p.name.toLowerCase() === label.toLowerCase())) {
        return 'Ce nom est déjà utilisé. Choisissez-en un autre.';
    }
    let i = 1;
    while (room.players.some(p => p.name === 'Équipe ' + i)) i++;
    player = { ...team(label || 'Équipe ' + i), key, offlineUntil: null, left: false };
    room.players.push(player);
    chooseHost(room);
}

function chooseHost(room) {
    const connected = p => p && !p.offlineUntil && !p.left;
    if (!connected(room.players[room.host])) room.host = Math.max(0, room.players.findIndex(connected));
}

function resume(room, now) {
    if (!room.pausedAt || room.players.some(p => p.offlineUntil)) return;
    const gap = now - room.pausedAt;
    room.expires += gap;
    room.questionStartTime += gap;
    if (room.advanceAt) room.advanceAt += gap;
    room.pausedAt = null;
}

export function disconnect(room, key, now, leave = false) {
    const p = room.players.find(p => p.key === key);
    if (!p || p.left || room.phase === 'finished') return;
    record(room, p, leave ? (p.offlineUntil ? 'timeout' : 'leave') : 'disconnect', now);
    if (!leave) {
        p.offlineUntil = now + RECONNECT_MS;
        if (room.phase === 'play') room.pausedAt ??= now;
    } else if (room.phase === 'lobby') {
        const host = room.players[room.host];
        room.players.splice(room.players.indexOf(p), 1);
        room.host = room.players.indexOf(host);
        if (!room.players.length) room.expires = now;
    } else {
        p.left = true;
        p.offlineUntil = null;
        resume(room, now);
        if (room.players.filter(item => !item.left).length < 2) {
            finish(room, now, 'Il reste moins de deux équipes.');
        } else if (p === room.players[room.activePlayerIndex]) {
            deal(room, now);
        }
    }
    chooseHost(room);
}

function deal(room, now) {
    if (room.totalAsked) {
        do {
            room.activePlayerIndex = (room.activePlayerIndex + 1) % room.players.length;
        } while (room.players[room.activePlayerIndex].left);
    }
    if (!room.deck.length) {
        room.deck = shuffle(bank.map((q, i) => i).filter(i => room.theme === 'all' || bank[i].theme === room.theme));
        if (room.deck.at(-1) === room.question) room.deck.unshift(room.deck.pop());
    }
    room.totalAsked++;
    room.question = room.deck.pop();
    room.order = shuffle([0, 1, 2, 3]);
    room.removed = [];
    room.answer = null;
    room.advanceAt = null;
    room.questionStartTime = now;
}

function finish(room, now, reason = '') {
    room.phase = 'finished';
    room.endedAt = now;
    if (room.matchId && room.players.some(p => p.history)) room.archiveAt = now + 100;
    room.reason = reason;
    room.pausedAt = room.advanceAt = null;
    room.expires = now + 120_000;
    room.players.forEach(p => { p.offlineUntil = null; });
}

// The server checks every action against the current turn and question number.
export function act(room, index, msg, now) {
    if (msg.type === 'history') return setHistory(room, room.players[index], msg.enabled);
    if (msg.type === 'start' && index === room.host && room.phase === 'lobby') {
        if (room.players.length < 2 || room.players.some(p => p.offlineUntil)) return false;
        room.phase = 'play';
        room.matchId = crypto.randomUUID();
        room.startedAt = now;
        room.expires = now + room.duration * 1000;
        deal(room, now);
        return true;
    }
    if (room.phase !== 'play') return false;
    if (msg.type === 'end' && index === room.host) {
        finish(room, now);
        return true;
    }
    if (room.pausedAt || now >= room.expires || msg.turn !== room.totalAsked) return false;
    if (room.answer) {
        if (msg.type !== 'next' || (index !== room.activePlayerIndex && index !== room.host)) return false;
        deal(room, now);
        return true;
    }
    if (index !== room.activePlayerIndex) return false;
    const player = room.players[index];
    const q = bank[room.question];
    if (msg.type === 'skip' && player.jokerSkip) {
        record(room, player, 'skip', now);
        player.jokerSkip = false;
        deal(room, now);
    } else if (msg.type === 'half' && player.joker5050) {
        record(room, player, 'half', now);
        player.joker5050 = false;
        room.removed = shuffle([0, 1, 2, 3].filter(i => room.order[i] !== q.correct)).slice(0, 2);
    } else if (msg.type === 'answer' && [0, 1, 2, 3].includes(msg.option) && !room.removed.includes(msg.option)) {
        const result = recordAnswer(room, q, room.order[msg.option] === q.correct, now - room.questionStartTime);
        room.answer = { option: msg.option, ...result };
        record(room, player, 'answer', now, {
            choice: q.options[room.order[msg.option]], correct: room.order[msg.option] === q.correct
        });
        if (room.autoAdvance) room.advanceAt = now + 2600;
        // Bound stored review text even if players rush through repeated decks.
        if (room.errors.length > 100) room.errors.shift();
    } else {
        return false;
    }
    return true;
}

export function nextAlarm(room) {
    return Math.min(room.pausedAt ? Infinity : room.expires,
        room.pausedAt ? Infinity : (room.advanceAt ?? Infinity),
        ...room.players.map(p => p.offlineUntil ?? Infinity));
}

export function tick(room, now) {
    for (const p of [...room.players]) {
        if (p.offlineUntil && p.offlineUntil <= now) disconnect(room, p.key, now, true);
    }
    if (room.pausedAt) return;
    if (room.expires <= now) {
        if (room.phase === 'play') finish(room, now);
        else room.phase = 'expired';
    } else if (room.advanceAt && room.advanceAt <= now) {
        deal(room, now);
    }
}

export function snapshot(room, me, now) {
    const { deck, errors, questionStartTime, matchId, archiveAt, ...view } = room;
    view.sharingHistory = !!room.players[me]?.history;
    view.players = room.players.map(({ key, history, ...publicInfo }) => publicInfo);
    if (room.phase === 'finished') view.errors = errors;
    return { ...view, remaining: Math.max(0, room.expires - (room.pausedAt || now)), me };
}
