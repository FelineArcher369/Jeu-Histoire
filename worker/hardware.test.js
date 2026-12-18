import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hardwareCounters } from './hardware-counters.js';

test('hardware counts are independent and missing measurements stay absent', () => {
    assert.deepEqual(hardwareCounters({ cpu: 'mid', touch: 'no' }), ['hw_cpu_mid', 'hw_touch_no']);
    assert.equal(hardwareCounters({}), null);
    assert.deepEqual(hardwareCounters({ adapter: 'reported', charging: 'missing', mp3: 'yes' }),
        ['hw_adapter_reported', 'hw_charging_missing', 'hw_mp3_yes']);
});

test('only known categories and buckets can reach storage', () => {
    for (const input of [[], null, 'cpu', { cpu: 16 }, { battery: 70 }, { downlink: '5' }, { platform: 'macOS' }, { gl: 'renderer' },
        { cpu: 'small', name: 'team' }, { constructor: 'yes' }]) {
        assert.equal(hardwareCounters(input), null);
    }
});
