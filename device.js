// Uniquement chargé par device.html. La fiche n'écrit rien dans le stockage du jeu.
function section(title) {
    const heading = document.createElement('h3');
    heading.textContent = title;
    const list = document.createElement('dl');
    document.getElementById('details').append(heading, list);
    return (label, value) => {
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = label;
        detail.textContent = value == null || value === '' ? 'Indisponible' : value;
        list.append(term, detail);
    };
}

const yesNo = value => value == null ? null : value ? 'Oui' : 'Non';
const unit = (value, suffix) => Number.isFinite(value) ? value.toLocaleString('fr-FR') + ' ' + suffix : null;
function media(feature, choices) {
    return choices.find(([key]) => matchMedia('(' + feature + ': ' + key + ')').matches)?.[1];
}

function deviceReport() {
    const table = document.getElementById('categories');
    table.replaceChildren();
    document.getElementById('details').replaceChildren();
    const local = section('Affichage et graphismes');
    for (const [label, value, category] of hardware.preview()) {
        if (category === null) {
            local(label, value);
        } else {
            const row = table.insertRow();
            for (const cell of [label, value, category]) row.insertCell().textContent = cell;
        }
    }
    local('Zone disponible en pixels CSS', screen.availWidth + ' × ' + screen.availHeight);
    local('Orientation de l’écran', screen.orientation?.type?.replace('-primary', '').replace('-secondary', '').replace('landscape', 'Paysage').replace('portrait', 'Portrait'));
    local('Rotation', unit(screen.orientation?.angle, '°'));
    local('Gamme de couleurs', media('color-gamut', [['rec2020', 'Rec. 2020'], ['p3', 'P3'], ['srgb', 'sRGB']]));
    local('Plage dynamique', media('dynamic-range', [['high', 'HDR'], ['standard', 'Standard']]));
    local('Profondeur des pixels', unit(screen.pixelDepth, 'bits'));
    showAdapter(local);

    const input = section('Commandes');
    input('Pointeur principal', media('pointer', [['fine', 'Précis'], ['coarse', 'Large'], ['none', 'Aucun']]));
    input('Survol', media('any-hover', [['hover', 'Disponible'], ['none', 'Indisponible']]));
    input('API manette de jeu', yesNo(!!navigator.getGamepads));
    input('API de vibration', yesNo(!!navigator.vibrate));

    const browser = section('Système et navigateur');
    browser('Plateforme déclarée', navigator.userAgentData?.platform || navigator.platform);
    if (navigator.userAgentData) browser('Mode mobile déclaré', yesNo(navigator.userAgentData.mobile));
    browser('WebAssembly', yesNo(typeof WebAssembly !== 'undefined'));
    browser('Web Audio', yesNo(!!(window.AudioContext || window.webkitAudioContext)));
    browser('Décodage vidéo WebCodecs', yesNo(!!window.VideoDecoder));
    browser('Mode plein écran', yesNo(document.fullscreenEnabled));

    const playback = section('Lecture multimédia annoncée par le navigateur');
    const audio = document.createElement('audio');
    const video = document.createElement('video');
    for (const [label, element, type] of [
        ['MP3', audio, 'audio/mpeg'], ['AAC', audio, 'audio/mp4; codecs="mp4a.40.2"'],
        ['Opus', audio, 'audio/webm; codecs="opus"'], ['FLAC', audio, 'audio/flac'],
        ['H.264', video, 'video/mp4; codecs="avc1.42E01E"'], ['VP9', video, 'video/webm; codecs="vp9"'],
        ['AV1', video, 'video/mp4; codecs="av01.0.05M.08"']
    ]) {
        const support = element.canPlayType(type);
        playback(label, support === 'probably' ? 'Probable' : support === 'maybe' ? 'Possible' : 'Non annoncé');
    }

    const connection = section('Connexion estimée par le navigateur');
    const net = navigator.connection;
    connection('État déclaré', navigator.onLine ? 'En ligne' : 'Hors ligne');
    connection('Classe de débit estimée', net?.effectiveType?.toUpperCase());
    connection('Débit descendant estimé', unit(net?.downlink, 'Mbit/s'));
    connection('Temps aller-retour estimé', unit(net?.rtt, 'ms'));
    connection('Économie de données', yesNo(net?.saveData));
    showBattery(section('Alimentation'));
}

async function showAdapter(add) {
    try {
        const adapter = await navigator.gpu?.requestAdapter();
        const info = adapter?.info;
        if (info) add('Adaptateur WebGPU', [info.vendor, info.architecture, info.description].filter(Boolean).join(' · '));
        if (adapter) add('Texture 2D max. WebGPU', unit(adapter.limits.maxTextureDimension2D, 'px'));
    } catch { /* Une API présente peut être désactivée dans ce contexte. */ }
}

async function showBattery(add) {
    try {
        const battery = await navigator.getBattery?.();
        if (battery) {
            add('Charge indiquée', unit(Math.round(100 * battery.level), '%'));
            add('En charge', yesNo(battery.charging));
            return;
        }
    } catch { /* Les informations d’alimentation peuvent être masquées. */ }
    add('Batterie', 'Indisponible');
}

document.getElementById('refresh').onclick = deviceReport;
deviceReport();
