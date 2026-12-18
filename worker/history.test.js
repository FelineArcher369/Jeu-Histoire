import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { act, createRoom, disconnect, join, snapshot, tick } from './game.js';
import { MatchStore, matchReport, record } from './history.js';

function lobby() {
    const room = createRoom('ABCDEF', {}, 10);
    join(room, 'secret-1', 'Alpha', 100);
    join(room, 'secret-2', 'Beta', 110);
    return room;
}

function play(room) {
    assert.ok(act(room, 0, { type: 'start' }, 200));
    const option = room.order.indexOf(QUESTION_BANK[room.question].correct);
    assert.ok(act(room, 0, { type: 'answer', turn: 1, option }, 4200));
}

function playAndFinish() {
    const room = lobby();
    act(room, 0, { type: 'history', enabled: true }, 150);
    play(room);
    act(room, 0, { type: 'end' }, 5000);
    return matchReport(room);
}

test('default off, no late opt-in, and no history for teams that withdraw', () => {
    const room = lobby();
    assert.equal(matchReport(room), null);
    assert.ok(!act(room, 1, { type: 'history', enabled: 'yes' }, 150));
    assert.ok(act(room, 0, { type: 'history', enabled: true }, 160));
    play(room);
    assert.ok(!act(room, 1, { type: 'history', enabled: true }, 4600));
    assert.ok(act(room, 0, { type: 'history', enabled: false }, 4700));
    assert.equal(room.players[0].history, undefined);
    tick(room, room.expires);
    assert.equal(room.archiveAt, undefined);
    assert.equal(matchReport(room), null);
});

test('a team can only opt in for its own seat and other players cannot see its history', () => {
    const room = lobby();
    assert.ok(act(room, 0, { type: 'history', enabled: true, seat: 2 }, 150));
    play(room);
    const mine = snapshot(room, 0, 4400), other = snapshot(room, 1, 4400);
    assert.equal(mine.sharingHistory, true);
    assert.equal(other.sharingHistory, false);
    for (const view of [mine, other]) {
        assert.ok(!('matchId' in view));
        assert.ok(view.players.every(p => !('history' in p) && !('key' in p)));
    }
    record(room, room.players[0], 'rejected', 4300);
    disconnect(room, 'secret-1', 4600);
    join(room, 'secret-1', 'ignored', 6200);
    tick(room, room.expires);
    const report = matchReport(room);
    assert.ok(!JSON.stringify(report).includes('secret-'));
    assert.ok(!JSON.stringify(report).includes('Beta'));
    assert.equal(report.teams.length, 1);
    const team = report.teams[0];
    assert.equal(team.seat, 1);
    assert.equal(team.rejected, 1);
    assert.equal(team.reconnects, 1);
    assert.equal(team.events[0].responseMs, 4000);
    assert.equal(team.events[0].score, 140);
    assert.equal(team.events[0].correct, true);
    assert.deepEqual(team.events.map(e => e.kind), ['answer','rejected','disconnect','reconnect']);
});

// Use real SQLite to check the schema, queries, deduplication and cascading expiry.
test('archives are idempotent, split reused codes by match, and expire after seven days', t => {
    const db = new DatabaseSync(':memory:');
    t.after(() => db.close());
    const store = new MatchStore({
        transactionSync(callback) {
            db.exec('BEGIN');
            try { callback(); db.exec('COMMIT'); }
            catch (error) { db.exec('ROLLBACK'); throw error; }
        },
        sql: {
            exec(sql, ...params) {
                const result = db.prepare(sql).all(...params);
                return { toArray: () => result, one: () => result[0] };
            }
        }
    });
    const first = playAndFinish(), second = playAndFinish();
    assert.notEqual(first.id, second.id);
    second.end += 3000;
    store.write(first);
    store.write(first);
    store.write(second);
    assert.equal(store.read({ room: 'ABCDEF' }).teams.length, 2);
    assert.equal(store.read({ room: 'ZZZZZZ' }).teams.length, 0);
    const match = store.read({ match: first.id });
    assert.equal(match.teams.length, 1);
    assert.equal(match.events.length, 1);
    assert.equal(match.events[0].correct, 1);
    assert.equal(store.nextExpiry(), first.end + 7 * 86400000);
    store.prune(store.nextExpiry());
    assert.equal(store.read({ match: first.id }).events.length, 0);
    assert.equal(store.read({}).teams.length, 1);
    store.prune(store.nextExpiry());
    assert.equal(store.nextExpiry(), null);
});
