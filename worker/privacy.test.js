import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { hardwareCounters } from './hardware-counters.js';

const source = readFileSync(new URL('../privacy.js', import.meta.url), 'utf8');
function load(cookie) {
    const nodes = new Map();
    const calls = [];
    const frame = { contentWindow: {}, removeAttribute() {} };
    const window = new EventTarget();
    const document = {
        cookie: 'chrono_stats=' + cookie,
        getElementById(id) {
            if (!nodes.has(id)) nodes.set(id, Object.assign(new EventTarget(), {
                querySelector: () => frame,
                showModal() { this.open = true; },
                close() { this.open = false; this.dispatchEvent(new Event('close')); }
            }));
            return nodes.get(id);
        }
    };
    const preferences = runInNewContext(source + '\npreferences', {
        document, window, AbortController, Event, location: new URL('https://example.test/'),
        deviceCounters: hardwareCounters,
        fetch: async url => { calls.push(url.split('/').pop()); }
    });
    function message(data, source = frame.contentWindow) {
        window.dispatchEvent(Object.assign(new Event('message'), { source, data, origin: 'null' }));
    }
    return { document, calls, preferences, message, window,
        click: id => document.getElementById(id).dispatchEvent(new Event('click')) };
}

const confirmation = { type: 'accept', categories: { cpu: 'mid', latency: 'reported' } };

test('old approvals and the refusal button never enable tracking', () => {
    for (const cookie of ['', 'yes', 'yes_v2', 'yes_v3']) {
        const { document, calls, preferences, click } = load(cookie);
        assert.equal(document.getElementById('cookiePanel').hidden, false);
        click('declineStats');
        preferences.track('start_solo');
        assert.equal(preferences.read('chrono_stats'), 'no');
        assert.deepEqual(calls, []);
    }
});

test('preview, unrelated messages, invalid readings and refusal cannot submit a report', () => {
    const { click, calls, message } = load('no');
    click('openDevice');
    message(confirmation);
    click('acceptStats');
    message(confirmation, {});
    message({ type: 'accept', categories: { battery: 75 } });
    message({ type: 'decline' });
    message(confirmation);
    assert.deepEqual(calls, []);
});

test('review requires confirmation, withdrawal prevents subsequent events', () => {
    const { document, calls, preferences, click, message } = load('no');
    assert.equal(document.getElementById('cookiePanel').hidden, true);
    click('acceptStats');
    assert.deepEqual(calls, []);
    message(confirmation);
    message(confirmation);
    preferences.track('start_team');
    click('declineStats');
    preferences.track('finish_team');
    assert.deepEqual(calls, ['visit', 'device', 'start_team']);
});

test('stored consent counts a visit without resending the report', () => {
    const { calls } = load('yes_v4');
    assert.deepEqual(calls, ['visit']);
});

test('both refusal controls notify the live match', () => {
    const { click, window, message } = load('yes_v4');
    let withdrawn = 0;
    window.addEventListener('chrono:decline', () => withdrawn++);
    click('declineStats');
    click('acceptStats');
    message({ type: 'decline' });
    assert.equal(withdrawn, 2);
});
