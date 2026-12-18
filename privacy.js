// Le navigateur ne joint ni cookie ni URL de provenance aux compteurs.
const backend = ['localhost', '127.0.0.1'].includes(location.hostname)
    ? 'http://127.0.0.1:8796'
    : 'https://jeu-histoire-rooms.stage12.workers.dev';

const preferences = (() => {
    const panel = document.getElementById('cookiePanel');
    const read = key => {
        try {
            return document.cookie.split('; ').find(part => part.startsWith(key + '='))?.split('=')[1];
        } catch { return undefined; }
    };
    function save(key, value) {
        try {
            document.cookie = key + '=' + value + '; Max-Age=15552000; Path=/; SameSite=Lax'
                + (location.protocol === 'https:' ? '; Secure' : '');
        } catch { /* Le jeu fonctionne aussi sans cookies. */ }
    }
    let visited = false;
    function track(event) {
        if (read('chrono_stats') !== 'yes' || (event === 'visit' && visited)) return;
        if (event === 'visit') visited = true;
        fetch(backend + '/event/' + event, {
            method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true
        }).catch(() => {}); // Une panne des statistiques ne bloque jamais le jeu.
    }
    function choose(value) {
        save('chrono_stats', value);
        panel.hidden = true;
        if (value === 'yes') track('visit');
    }
    document.getElementById('acceptStats').onclick = () => choose('yes');
    document.getElementById('declineStats').onclick = () => choose('no');
    document.getElementById('manageCookies').onclick = () => {
        panel.hidden = false;
        document.getElementById('declineStats').focus({ preventScroll: true });
        window.scrollTo(0, 0);
    };
    panel.hidden = ['yes', 'no'].includes(read('chrono_stats'));
    track('visit');
    return { track, read, save };
})();
