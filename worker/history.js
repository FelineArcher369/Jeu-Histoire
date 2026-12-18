// Private, opt-in match history. Never put this buffer in a WebSocket snapshot.
const MAX_EVENTS = 160;
const WEEK = 7 * 86400000;

export function setHistory(room, player, enabled) {
    if (enabled === true && room.phase === 'lobby') {
        player.history ??= { events: [], rejected: 0, reconnects: 0, omitted: 0 };
        return true;
    }
    if (enabled === false && ['lobby', 'play'].includes(room.phase)) {
        delete player.history;
        return true;
    }
    return false;
}

export function record(room, player, kind, now, answer = null) {
    const log = player?.history;
    if (!log || room.phase !== 'play') return;
    if (kind === 'reconnect') log.reconnects++;
    if (kind === 'rejected') log.rejected++;
    if (log.events.length >= MAX_EVENTS) {
        log.omitted++;
        return;
    }
    log.events.push({
        time: now, kind, turn: room.totalAsked, question: globalThis.QUESTION_BANK[room.question].id,
        choice: answer?.choice ?? null, correct: answer?.correct ?? null,
        responseMs: answer ? Math.max(0, now - room.questionStartTime) : null,
        score: player.score
    });
}

// Whitelist fields. Session keys and other teams' details stay in the room.
export function matchReport(room) {
    if (room.phase !== 'finished' || !room.matchId) return null;
    const teams = [];
    room.players.forEach((p, index) => {
        if (!p.history) return;
        const { events, reconnects, rejected, omitted } = p.history;
        teams.push({
            seat: index + 1, name: p.name, score: p.score, answered: p.answeredCount,
            correct: p.correctCount, reconnects, rejected, omitted, events
        });
    });
    if (!teams.length) return null;
    return { id: room.matchId, room: room.code, start: room.startedAt, end: room.endedAt, teams };
}

export class MatchStore {
    constructor(storage) {
        this.storage = storage;
        this.sql = storage.sql;
        this.sql.exec(`CREATE TABLE IF NOT EXISTS match_teams (
            match_id TEXT NOT NULL, seat INTEGER NOT NULL, room_code TEXT NOT NULL,
            started_at INTEGER NOT NULL, ended_at INTEGER NOT NULL, team_name TEXT NOT NULL,
            score INTEGER, answered INTEGER, correct INTEGER, reconnects INTEGER,
            rejected INTEGER, omitted INTEGER, PRIMARY KEY(match_id, seat)
        )`);
        this.sql.exec('CREATE INDEX IF NOT EXISTS match_end ON match_teams(ended_at)');
        this.sql.exec(`CREATE TABLE IF NOT EXISTS match_events (
            match_id TEXT NOT NULL, seat INTEGER NOT NULL, seq INTEGER NOT NULL,
            at_ms INTEGER NOT NULL, event TEXT NOT NULL, turn INTEGER, question_id TEXT,
            choice TEXT, correct INTEGER, response_ms INTEGER, score INTEGER,
            PRIMARY KEY(match_id, seat, seq),
            FOREIGN KEY(match_id, seat) REFERENCES match_teams(match_id, seat) ON DELETE CASCADE
        )`);
    }

    // A retry after an interrupted alarm must not duplicate a match.
    write(report) {
        this.storage.transactionSync(() => {
            for (const team of report.teams) {
                const saved = this.sql.exec(`INSERT INTO match_teams
                    (match_id, seat, room_code, started_at, ended_at, team_name, score, answered, correct,
                     reconnects, rejected, omitted) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)
                    ON CONFLICT(match_id, seat) DO NOTHING RETURNING seat`,
                    report.id, team.seat, report.room, report.start, report.end, team.name,
                    team.score, team.answered, team.correct, team.reconnects, team.rejected, team.omitted);
                if (!saved.toArray().length) continue;
                team.events.forEach((e, i) => {
                    this.sql.exec(`INSERT INTO match_events
                        (match_id, seat, seq, at_ms, event, turn, question_id, choice, correct, response_ms, score)
                        VALUES(?,?,?,?,?,?,?,?,?,?,?)`, report.id, team.seat, i + 1, e.time, e.kind, e.turn,
                        e.question, e.choice, e.correct == null ? null : Number(e.correct), e.responseMs, e.score);
                });
            }
        });
    }

    read(filter) {
        const summaries = `SELECT match_id, room_code, datetime(ended_at/1000, 'unixepoch') AS ended_utc,
            seat, team_name, score, answered, correct, reconnects, rejected, omitted FROM match_teams`;
        if (filter.match) {
            const teams = this.sql.exec(summaries + ' WHERE match_id=? ORDER BY seat', filter.match).toArray();
            const events = this.sql.exec(`SELECT seat, seq, at_ms, event, turn, question_id, choice, correct,
                response_ms, score FROM match_events WHERE match_id=? ORDER BY at_ms, seat, seq`, filter.match).toArray();
            return { teams, events };
        }
        const args = filter.room ? [filter.room] : [];
        const where = filter.room ? ' WHERE room_code=?' : '';
        const query = summaries + ' WHERE match_id IN (SELECT DISTINCT match_id FROM match_teams'
            + where + ' ORDER BY ended_at DESC LIMIT 25) ORDER BY ended_at DESC, match_id, seat';
        return { teams: this.sql.exec(query, ...args).toArray() };
    }

    prune(now) {
        this.sql.exec('DELETE FROM match_teams WHERE ended_at <= ?', now - WEEK);
    }

    nextExpiry() {
        const first = this.sql.exec('SELECT MIN(ended_at) AS oldest FROM match_teams').one().oldest;
        return first == null ? null : first + WEEK;
    }
}
