// Les valeurs détaillées servent uniquement à l'aperçu demandé par le joueur.
// Les noms de catégories sont aussi validés par le Worker.
const hardware = (() => {
    function read(get) {
        try { return get() ?? null; } catch { return null; }
    }
    function graphics() {
        const canvas = document.createElement('canvas');
        const gl2 = canvas.getContext('webgl2');
        const gl = gl2 || canvas.getContext('webgl');
        if (!gl) return { kind: 'off' };
        const info = {
            kind: gl2 ? 'v2' : 'v1',
            texture: read(() => gl.getParameter(gl.MAX_TEXTURE_SIZE)),
            viewport: read(() => gl.getParameter(gl.MAX_VIEWPORT_DIMS).join(' × '))
        };
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return info;
    }
    const groups = {
        cpu: { small: '1–4', mid: '5–8', large: '9 ou plus' },
        ram: { small: '≤ 2 Gio', mid: 'Plus de 2 à 4 Gio', large: '> 4 Gio' },
        screen: { small: '< 1 024 px', mid: '1 024–1 919 px', large: '≥ 1 920 px' },
        density: { standard: '≤ 1×', high: '> 1×' },
        touch: { yes: 'Tactile', no: 'Non tactile' },
        gl: { v2: 'WebGL 2', v1: 'WebGL 1', off: 'Indisponible' },
        webgpu: { yes: 'API présente', no: 'API absente' }
    };
    function inspect(preview = false) {
        const counts = {};
        const rows = [];
        function add(title, detail, name, bucket) {
            if (bucket) counts[name] = bucket;
            if (preview) rows.push([title, detail ?? 'Indisponible', bucket ? groups[name][bucket] : '—']);
        }
        const cpu = read(() => navigator.hardwareConcurrency);
        const ram = read(() => navigator.deviceMemory);
        const width = read(() => screen.width), height = read(() => screen.height);
        const longest = Math.max(width, height);
        const density = read(() => window.devicePixelRatio);
        const touch = read(() => navigator.maxTouchPoints);
        const gl = read(graphics);
        const gpu = read(() => !!navigator.gpu);
        add('Processeurs logiques', cpu, 'cpu', cpu && (cpu <= 4 ? 'small' : cpu <= 8 ? 'mid' : 'large'));
        add('Mémoire estimée', ram && ram + ' Gio', 'ram', ram && (ram <= 2 ? 'small' : ram <= 4 ? 'mid' : 'large'));
        add('Écran en pixels CSS', width && height ? width + ' × ' + height : null,
            'screen', longest && (longest < 1024 ? 'small' : longest < 1920 ? 'mid' : 'large'));
        add('Rapport de pixels', density && density + '×', 'density', density && (density <= 1 ? 'standard' : 'high'));
        add('Points tactiles', touch, 'touch', touch == null ? null : touch ? 'yes' : 'no');
        add('Graphismes 3D', gl && groups.gl[gl.kind], 'gl', gl?.kind);
        add('WebGPU', gpu == null ? null : gpu ? 'Oui' : 'Non', 'webgpu', gpu == null ? null : gpu ? 'yes' : 'no');
        if (preview) {
            const bits = read(() => screen.colorDepth);
            add('Profondeur de couleur', bits && bits + ' bits');
            add('Pointeur précis', read(() => matchMedia('(any-pointer: fine)').matches ? 'Oui' : 'Non'));
            add('Survol', read(() => matchMedia('(any-hover: hover)').matches ? 'Oui' : 'Non'));
            add('Affichage HDR', read(() => matchMedia('(dynamic-range: high)').matches ? 'Oui' : 'Non'));
            add('Texture max. WebGL', gl?.texture && gl.texture + ' px');
            add('Zone max. WebGL', gl?.viewport);
        }
        return { counts, rows };
    }
    function render(rows) {
        const body = document.getElementById('deviceRows');
        body.replaceChildren();
        for (const values of rows) {
            const row = body.insertRow();
            for (const value of values) {
                const cell = row.insertCell();
                cell.className = 'py-1 pr-2 border-b border-slate-700';
                cell.textContent = value;
            }
        }
        document.getElementById('deviceReport').hidden = false;
    }
    document.getElementById('inspectDevice').onclick = async () => {
        const { rows } = inspect(true);
        render(rows);
        // Informations supplémentaires locales, jamais jointes à la requête.
        try {
            const adapter = await navigator.gpu?.requestAdapter();
            const info = adapter?.info;
            if (info) {
                const description = [info.vendor, info.architecture, info.description].filter(Boolean).join(' · ');
                if (description) rows.push(['Adaptateur graphique', description, '—']);
                render(rows);
            }
        } catch { /* WebGPU peut être désactivé. */ }
    };
    return { categories: () => inspect().counts };
})();
