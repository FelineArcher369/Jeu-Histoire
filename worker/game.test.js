import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRoom, join, act, snapshot, tick, disconnect, nextAlarm } from './game.js';

function lobby(size = 2) {
    const room = createRoom('ABCDEF', { theme: 'H1', duration: 300, autoAdvance: true }, 100);
    for (let i = 0; i < size; i++) assert.equal(join(room, 'private' + i, 'Team ' + i, 100), undefined);
    return room;
}
function playing(size = 2) {
    const room = lobby(size);
    assert.equal(act(room, 0, { type: 'start' }, 200), true);
    return room;
}

test('36 questions, each with four options and a valid answer', () => {
    assert.equal(QUESTION_BANK.length, 36);
    for (const q of QUESTION_BANK) {
        assert.equal(q.options.length, 4);
        assert.ok(q.options[q.correct]);
    }
});
test('only the host can start, two to four teams, private keys stay private', () => {
    const room = lobby(1);
    assert.ok(!act(room, 0, { type: 'start' }, 200));
    for (let i = 1; i < 4; i++) assert.equal(join(room, 'private' + i, '', 200), undefined);
    assert.ok(join(room, 'extra', 'Extra', 201));
    assert.ok(!act(room, 1, { type: 'start' }, 200));
    assert.ok(!JSON.stringify(snapshot(room, 1, 250)).includes('private'));
    disconnect(room, 'private0', 250, true);
    assert.equal(room.players[room.host].key, 'private1');
});
test('turn checks, 50/50, score, duplicate and stale actions, auto and final alarms', () => {
    const room = playing();
    const answer = { type: 'answer', turn: 1, option: room.order.indexOf(QUESTION_BANK[room.question].correct) };
    assert.equal(QUESTION_BANK[room.question].theme, 'H1');
    assert.ok(!act(room, 1, answer, 300));
    assert.ok(!act(room, 1, { type: 'end' }, 300));
    assert.ok(act(room, 0, { type: 'half', turn: 1 }, 300));
    assert.equal(room.removed.length, 2);
    assert.ok(!act(room, 0, { ...answer, option: room.removed[0] }, 350));
    assert.ok(act(room, 0, answer, 4200));
    assert.equal(room.players[0].score, 140);
    assert.ok(!act(room, 0, answer, 4300));
    tick(room, nextAlarm(room));
    assert.equal(room.activePlayerIndex, 1);
    assert.ok(!act(room, 1, answer, 7000));
    assert.ok(act(room, 1, { type: 'skip', turn: 2 }, 7200));
    assert.equal(room.activePlayerIndex, 0);
    tick(room, room.expires);
    assert.equal(room.phase, 'finished');
    tick(room, room.expires);
    assert.equal(room.phase, 'expired');
});
test('refresh pauses and restores a seat, then an absent opponent times out', () => {
    const room = playing();
    disconnect(room, 'private0', 1000);
    assert.ok(!act(room, 0, { type: 'skip', turn: 1 }, 1100));
    join(room, 'private0', 'ignore', 4000);
    assert.equal(room.players.length, 2);
    assert.equal(room.expires, 303200);
    disconnect(room, 'private1', 5000);
    tick(room, nextAlarm(room));
    assert.equal(room.phase, 'finished');
});
test('three teams continue when the active team leaves', () => {
    const room = playing(3);
    disconnect(room, 'private0', 4000, true);
    assert.equal(room.phase, 'play');
    assert.equal(room.activePlayerIndex, 1);
    assert.equal(room.host, 1);
});
