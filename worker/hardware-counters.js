const buckets = new Map([
    ['cpu', ['small', 'mid', 'large']],
    ['ram', ['small', 'mid', 'large']],
    ['screen', ['small', 'mid', 'large']],
    ['density', ['standard', 'high']],
    ['touch', ['yes', 'no']],
    ['gl', ['v1', 'v2', 'off']],
    ['webgpu', ['yes', 'no']]
]);

// Reject unexpected fields and exact measurements, even on a hand-crafted request.
export function hardwareCounters(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
    const keys = [];
    for (const [name, value] of Object.entries(input)) {
        if (!buckets.get(name)?.includes(value)) return null;
        keys.push('hw_' + name + '_' + value);
    }
    return keys;
}
