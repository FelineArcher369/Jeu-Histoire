import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hardwareCounters } from './hardware-counters.js';

test('hardware counts are independent and missing measurements stay absent', () => {
    assert.deepEqual(hardwareCounters({ cpu: 'mid', touch: 'no' }), ['hw_cpu_mid', 'hw_touch_no']);
    assert.deepEqual(hardwareCounters({}), []);
});

test('only known categories and buckets can reach storage', () => {
    for (const input of [[], null, 'cpu', { cpu: 16 }, { gl: 'renderer' },
        { cpu: 'small', name: 'team' }, { constructor: 'yes' }]) {
        assert.equal(hardwareCounters(input), null);
    }
});
