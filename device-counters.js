// Liste fermée partagée entre l’aperçu, la page de jeu et le Worker.
(() => {
    const sizes = ['small', 'mid', 'large'];
    const binary = ['yes', 'no'];
    const buckets = new Map([
        ['cpu', sizes], ['ram', sizes], ['screen', sizes],
        ['density', ['standard', 'high']], ['touch', binary],
        ['gl', ['v1', 'v2', 'off']], ['webgpu', binary]
    ]);
    // Pour les mesures détaillées on compte uniquement leur disponibilité.
    for (const name of [
        'color_depth', 'texture', 'viewport', 'available_screen', 'orientation', 'rotation',
        'gamut', 'range', 'pixel_depth', 'adapter', 'gpu_texture', 'pointer', 'platform',
        'connection', 'speed_class', 'downlink', 'latency', 'data_saver', 'battery', 'charging'
    ]) buckets.set(name, ['reported', 'missing']);
    for (const name of [
        'hover', 'gamepad', 'vibration', 'mobile', 'wasm', 'audio', 'video', 'fullscreen',
        'mp3', 'aac', 'opus', 'flac', 'h264', 'vp9', 'av1'
    ]) buckets.set(name, ['yes', 'no', 'missing']);

    globalThis.deviceCounters = input => {
        if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
        const keys = [];
        for (const [name, value] of Object.entries(input)) {
            if (!buckets.get(name)?.includes(value)) return null;
            keys.push('hw_' + name + '_' + value);
        }
        return keys.length ? keys : null;
    };
})();
