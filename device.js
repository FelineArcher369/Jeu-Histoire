// La fenêtre isolée ne communique que le choix du joueur et les catégories vérifiées.
const el = id => document.getElementById(id);
const consent = location.hash === '#consent' && parent !== window;
const yesNo = value => value == null ? null : value ? 'Oui' : 'Non';
const unit = (value, suffix) => Number.isFinite(value) ? value.toLocaleString('fr-FR') + ' ' + suffix : null;
let report;
let version = 0;

function media(feature, choices) {
    return choices.find(([key]) => matchMedia('(' + feature + ': ' + key + ')').matches)?.[1];
}

function renderRow(table, cells) {
    const row = table.insertRow();
    for (const cell of cells) row.insertCell().textContent = cell ?? 'Indisponible';
}

function section(title, counts) {
    const heading = document.createElement('h3');
    heading.textContent = title;
    const table = document.createElement('table');
    const headings = table.createTHead().insertRow();
    for (const label of ['Mesure', 'Valeur locale', 'Catégorie']) {
        const th = document.createElement('th');
        th.textContent = label;
        headings.append(th);
    }
    const body = table.createTBody();
    el('details').append(heading, table);
    function measure(key, label, value, supported) {
        const missing = value == null || value === '';
        const category = missing ? 'missing' : supported == null ? 'reported' : supported ? 'yes' : 'no';
        counts[key] = category;
        const shared = { missing: 'Indisponible', reported: 'Disponible', yes: 'Oui', no: 'Non' };
        renderRow(body, [label, missing ? 'Indisponible' : value, shared[category]]);
    }
    measure.support = (key, label, value) => measure(key, label, yesNo(value), value);
    return measure;
}

// Une API facultative lente ou bloquée ne doit pas bloquer le choix.
async function optional(get) {
    let timeout;
    try {
        return await Promise.race([
            get(),
            new Promise(resolve => { timeout = setTimeout(resolve, 1500); })
        ]);
    } catch { return null; }
    finally { clearTimeout(timeout); }
}

async function deviceReport() {
    const current = ++version;
    el('confirm').disabled = true;
    report = null;
    el('categories').replaceChildren();
    el('details').replaceChildren();
    const { counts, rows, gl } = hardware.inspect();
    for (const row of rows) renderRow(el('categories'), row);

    const local = section('Affichage et graphismes', counts);
    local('color_depth', 'Profondeur de couleur', unit(screen.colorDepth, 'bits'));
    local('texture', 'Texture max. WebGL', unit(gl?.texture, 'px'));
    local('viewport', 'Zone max. WebGL', gl?.viewport);
    local('available_screen', 'Zone disponible en pixels CSS', screen.availWidth && screen.availHeight
        ? screen.availWidth + ' × ' + screen.availHeight : null);
    local('orientation', 'Orientation de l’écran', screen.orientation?.type?.split('-')[0]?.replace('landscape', 'Paysage').replace('portrait', 'Portrait'));
    local('rotation', 'Rotation', unit(screen.orientation?.angle, '°'));
    local('gamut', 'Gamme de couleurs', media('color-gamut', [['rec2020', 'Rec. 2020'], ['p3', 'P3'], ['srgb', 'sRGB']]));
    local('range', 'Plage dynamique', media('dynamic-range', [['high', 'HDR'], ['standard', 'Standard']]));
    local('pixel_depth', 'Profondeur des pixels', unit(screen.pixelDepth, 'bits'));

    const input = section('Commandes', counts);
    input('pointer', 'Pointeur principal', media('pointer', [['fine', 'Précis'], ['coarse', 'Large'], ['none', 'Aucun']]));
    input.support('hover', 'Survol', media('any-hover', [['hover', true], ['none', false]]));
    input.support('gamepad', 'API manette de jeu', !!navigator.getGamepads);
    input.support('vibration', 'API de vibration', !!navigator.vibrate);

    const browser = section('Système et navigateur', counts);
    browser('platform', 'Plateforme déclarée', navigator.userAgentData?.platform || navigator.platform);
    browser.support('mobile', 'Mode mobile déclaré', navigator.userAgentData?.mobile);
    browser.support('wasm', 'WebAssembly', typeof WebAssembly !== 'undefined');
    browser.support('audio', 'Web Audio', !!(window.AudioContext || window.webkitAudioContext));
    browser.support('video', 'Décodage vidéo WebCodecs', !!window.VideoDecoder);
    browser.support('fullscreen', 'Mode plein écran', document.fullscreenEnabled);

    const playback = section('Lecture multimédia annoncée par le navigateur', counts);
    const audio = document.createElement('audio');
    const video = document.createElement('video');
    for (const [key, label, element, type] of [
        ['mp3', 'MP3', audio, 'audio/mpeg'], ['aac', 'AAC', audio, 'audio/mp4; codecs="mp4a.40.2"'],
        ['opus', 'Opus', audio, 'audio/webm; codecs="opus"'], ['flac', 'FLAC', audio, 'audio/flac'],
        ['h264', 'H.264', video, 'video/mp4; codecs="avc1.42E01E"'], ['vp9', 'VP9', video, 'video/webm; codecs="vp9"'],
        ['av1', 'AV1', video, 'video/mp4; codecs="av01.0.05M.08"']
    ]) {
        const support = element.canPlayType(type);
        playback(key, label, support === 'probably' ? 'Probable' : support === 'maybe' ? 'Possible' : 'Non annoncé', !!support);
    }

    const net = navigator.connection;
    const connection = section('Connexion estimée par le navigateur', counts);
    connection('connection', 'État déclaré', navigator.onLine ? 'En ligne' : 'Hors ligne');
    connection('speed_class', 'Classe de débit estimée', net?.effectiveType?.toUpperCase());
    connection('downlink', 'Débit descendant estimé', unit(net?.downlink, 'Mbit/s'));
    connection('latency', 'Temps aller-retour estimé', unit(net?.rtt, 'ms'));
    connection('data_saver', 'Économie de données', yesNo(net?.saveData));

    const [adapter, battery] = await Promise.all([
        optional(() => navigator.gpu?.requestAdapter()),
        optional(() => navigator.getBattery?.())
    ]);
    if (current !== version) return;
    const info = adapter?.info;
    local('adapter', 'Adaptateur WebGPU', info && [info.vendor, info.architecture, info.description].filter(Boolean).join(' · '));
    local('gpu_texture', 'Texture 2D max. WebGPU', unit(adapter?.limits?.maxTextureDimension2D, 'px'));
    const power = section('Alimentation', counts);
    power('battery', 'Charge indiquée', unit(Math.round(100 * battery?.level), '%'));
    power('charging', 'En charge', yesNo(battery?.charging));
    if (consent && deviceCounters(counts)) {
        report = counts;
        el('confirm').disabled = false;
    }
}

function choose(event) {
    if (!consent || !event.isTrusted) return;
    const accept = event.currentTarget === el('confirm');
    if (accept && !report) return;
    const message = accept ? { type: 'accept', categories: report } : { type: 'decline' };
    report = null;
    el('confirm').disabled = true;
    parent.postMessage(message, new URL(document.URL).origin);
}

el('actions').hidden = !consent;
el('confirm').onclick = choose;
el('deny').onclick = choose;
el('refresh').onclick = deviceReport;
deviceReport();
