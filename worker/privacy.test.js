import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../privacy.js', import.meta.url), 'utf8');

function load(cookie) {
    const nodes = new Map();
    const calls = [];
    const document = {
        cookie: 'chrono_stats=' + cookie,
        getElementById(id) {
            if (!nodes.has(id)) nodes.set(id, { querySelector: () => ({}) });
            return nodes.get(id);
        }
    };
    const preferences = runInNewContext(source + '\npreferences', {
        document, location: new URL('https://example.test/'),
        hardware: { categories() { calls.push('categories'); return {}; } },
        fetch: async url => { calls.push(url.split('/').pop()); }
    });
    return { document, calls, preferences, click: id => document.getElementById(id).onclick() };
}

test('legacy acceptance cannot enable analytics and refusing never reads hardware', () => {
    for (const cookie of ['', 'yes', 'yes_v2']) {
        const { document, calls, preferences, click } = load(cookie);
        assert.equal(document.getElementById('cookiePanel').hidden, false);
        click('declineStats');
        preferences.track('start_solo');
        assert.equal(preferences.read('chrono_stats'), 'no');
        assert.deepEqual(calls, []);
    }
});

test('refusal survives reload and withdrawal stops new events', () => {
    const { document, calls, preferences, click } = load('no');
    assert.equal(document.getElementById('cookiePanel').hidden, true);
    assert.deepEqual(calls, []);
    click('acceptStats');
    preferences.track('start_team');
    click('declineStats');
    preferences.track('finish_team');
    assert.deepEqual(calls, ['categories', 'visit', 'start_team']);
});
