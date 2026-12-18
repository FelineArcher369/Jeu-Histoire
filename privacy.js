const backend = ['localhost', '127.0.0.1'].includes(location.hostname)
    ? 'http://127.0.0.1:8796'
    : 'https://jeu-histoire-rooms.stage12.workers.dev';

const preferences = (() => {
    const el = id => document.getElementById(id);
    const panel = el('cookiePanel');
    const dialog = el('deviceDialog');
    const frame = dialog.querySelector('iframe');
    const read = key => {
        try {
            return document.cookie.split(/;\s*/).find(part => part.startsWith(key + '='))?.split('=')[1];
        } catch { return undefined; }
    };
    function save(key, value) {
        try {
            document.cookie = key + '=' + value + '; Max-Age=15552000; Path=/; SameSite=Lax'
                + (location.protocol === 'https:' ? '; Secure' : '');
        } catch { /* Le jeu fonctionne aussi sans cookies. */ }
    }

    // Les anciens « oui » sont ambigus. Les refus restent valables.
    const accepted = 'yes_v4';
    const choice = () => read('chrono_stats');
    let enabled = choice() === accepted;
    let visited = false;
    let reviewing = false;
    let requests = new AbortController();

    function post(event, body) {
        if (!enabled || choice() !== accepted) return;
        fetch(backend + '/v4/event/' + event, {
            method: 'POST', body, credentials: 'omit', referrerPolicy: 'no-referrer',
            signal: requests.signal, keepalive: true
        }).catch(() => {}); // Une panne des statistiques ne bloque jamais le jeu.
    }
    function track(event) {
        if (!enabled || choice() !== accepted) return;
        if (event === 'visit') {
            if (visited) return;
            visited = true;
        }
        post(event);
    }
    function decline() {
        enabled = false;
        reviewing = false;
        requests.abort();
        save('chrono_stats', 'no');
        window.dispatchEvent(new Event('chrono:decline'));
        panel.hidden = true;
        if (dialog.open) dialog.close();
    }
    function openReport(consent) {
        reviewing = consent;
        frame.src = './device.html?v=4' + (consent ? '#consent' : '');
        dialog.showModal();
    }
    el('declineStats').addEventListener('click', decline);
    el('acceptStats').addEventListener('click', () => openReport(true));
    for (const id of ['inspectDevice', 'openDevice']) {
        el(id).addEventListener('click', () => openReport(false));
    }
    dialog.addEventListener('close', () => {
        reviewing = false;
        frame.removeAttribute('src');
    });
    // Seul le rapport isolé ouvert pour choisir peut confirmer un envoi.
    window.addEventListener('message', event => {
        if (!reviewing || !dialog.open || event.source !== frame.contentWindow || event.origin !== 'null') return;
        if (event.data?.type === 'decline') return decline();
        if (event.data?.type !== 'accept' || !deviceCounters(event.data.categories)) return;
        reviewing = false;
        dialog.close();
        save('chrono_stats', accepted);
        enabled = choice() === accepted;
        panel.hidden = true;
        if (!enabled) return;
        requests = new AbortController();
        track('visit');
        post('device', JSON.stringify(event.data.categories));
    });
    el('manageCookies').addEventListener('click', () => {
        panel.hidden = false;
        el('declineStats').focus({ preventScroll: true });
        window.scrollTo(0, 0);
    });
    panel.hidden = enabled || choice() === 'no';
    track('visit');
    return { track, read, save };
})();
