const online = (() => {
    const el = id => document.getElementById(id);
    const validCode = /^[A-HJ-NP-Z2-9]{6}$/;
    let enabled = false, socket, session, room, timer, retry, deadline;
    function message(id, text = '') {
        el(id).textContent = text;
        el(id).hidden = !text;
    }
    function setOnline(on) {
        enabled = on;
        el('onlineMode').setAttribute('aria-pressed', String(on));
        el('localMode').setAttribute('aria-pressed', String(!on));
        el('localSetup').hidden = on;
        el('onlineSetup').hidden = !on;
        el('launchLabel').textContent = on ? 'Créer un salon' : 'Lancer la partie !';
        message('roomError');
    }
    function busy(on) {
        for (const id of ['joinRoom','launchGame','modeSoloBtn','modeTeamBtn','localMode','onlineMode']) {
            el(id).disabled = on;
        }
    }
    function remember() {
        try {
            if (session) sessionStorage.setItem('chrono_room', JSON.stringify(session));
            else sessionStorage.removeItem('chrono_room');
        } catch { /* Le stockage de session est facultatif. */ }
    }
    function send(type, option) {
        if (socket?.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type, option, turn: room?.totalAsked }));
        }
    }
    function setHistory(enabled) {
        if (!session || !room) return;
        // Keep a withdrawal pending across a brief disconnect until the server confirms it.
        if (!enabled) {
            session.withdrawHistory = true;
            remember();
        }
        if (socket?.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: 'history', enabled }));
        }
    }
    el('shareHistory').onchange = event => {
        if (event.isTrusted && room?.phase === 'lobby') setHistory(event.target.checked);
        event.target.checked = !!room?.sharingHistory;
    };
    el('withdrawHistory').onclick = () => setHistory(false);
    window.addEventListener('chrono:decline', () => setHistory(false));
    function leave() {
        clearInterval(timer);
        clearTimeout(retry);
        if (session) send('leave');
        const old = socket;
        socket = session = room = null;
        old?.close();
        remember();
        busy(false);
        el('lobby').hidden = true;
        el('historyChoice').hidden = el('historyActive').hidden = true;
        el('shareHistory').checked = false;
        el('nextQuestionBtn').hidden = false;
        el('endGameHeaderBtn').textContent = 'Terminer';
        message('turnInfo');
        message('networkMessage');
        if (location.hash.startsWith('#salon=')) history.replaceState(null, '', location.pathname + location.search);
    }
    function fail(text) {
        resetToHome();
        message('roomError', text);
        el('roomError').scrollIntoView({block:'center'});
    }
    function connect(code, saved) {
        if (code !== 'new' && !validCode.test(code)) return message('roomError', 'Entrez les 6 caractères du code.');
        if (location.protocol === 'file:') return message('roomError', 'Ouvrez le jeu sur le site pour jouer en ligne.');
        session = saved || {
            code, name: el('teamName').value.trim(),
            key: Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('')
        };
        busy(true);
        message('roomError');
        message('networkMessage', saved ? 'Reconnexion au salon…' : 'Connexion au salon…');
        const ws = socket = new WebSocket(backend.replace(/^http/, 'ws') + '/rooms/' + code);
        const timeout = setTimeout(() => ws.close(), 9000);
        ws.onopen = () => {
            if (socket === ws) ws.send(JSON.stringify({
                type: 'join', key: session.key, name: session.name, theme: state.theme,
                withdrawHistory: session.withdrawHistory === true,
                duration: state.duration, autoAdvance: el('autoAdvanceToggle').checked
            }));
        };
        ws.onmessage = event => {
            clearTimeout(timeout);
            if (socket !== ws) return;
            message('networkMessage');
            const previous = room;
            room = JSON.parse(event.data);
            if (!room.sharingHistory) delete session.withdrawHistory;
            el('historyChoice').hidden = room.phase !== 'lobby' || typeof room.sharingHistory !== 'boolean';
            el('shareHistory').checked = !!room.sharingHistory;
            el('historyActive').hidden = room.phase !== 'play' || !room.sharingHistory;
            session.code = room.code;
            session.lastSeen = Date.now();
            delete session.lostAt;
            if (room.phase === 'play' && !session.started) {
                preferences.track('start_online');
                session.started = true;
            }
            remember();
            el('homeScreen').classList.add('hidden');
            el('lobby').hidden = room.phase !== 'lobby';
            if (room.phase === 'lobby') renderLobby();
            else renderGame(previous);
            if (previous?.phase !== room?.phase) window.scrollTo(0, 0);
        };
        ws.onclose = event => {
            clearTimeout(timeout);
            if (socket !== ws) return;
            if (event.code >= 4000) return fail(event.reason || 'Salon fermé.');
            if (!session.lastSeen) return fail('Connexion impossible. Vérifiez le réseau et réessayez.');
            session.lostAt ??= Date.now();
            if (Date.now() - session.lostAt > 42000) return fail('Connexion perdue. Rejoignez un nouveau salon.');
            message('networkMessage', 'Connexion interrompue. Reconnexion en cours…');
            retry = setTimeout(() => connect(session.code, session), 1400);
        };
    }
    function renderLobby() {
        const host = room.me === room.host;
        el('roomCode').textContent = room.code;
        el('roomSettings').textContent = (room.theme === 'all' ? 'Tout le cours' : room.theme)
            + ' · ' + room.duration / 60 + ' min · ' + room.players.length + '/4 équipes';
        el('roomTeams').replaceChildren(...room.players.map((p, i) => {
            const li = document.createElement('li');
            li.className = 'bg-slate-800/80 border border-slate-700 p-3 rounded-xl text-sm font-semibold';
            li.textContent = TEAM_COLORS[i].avatar + ' ' + p.name + (i === room.me ? ' (vous)' : '')
                + (i === room.host ? ' · Hôte' : '') + (p.offlineUntil ? ' · Hors ligne' : '');
            return li;
        }));
        el('beginRoom').hidden = !host;
        el('beginRoom').disabled = room.players.length < 2 || room.players.some(p => p.offlineUntil);
        el('lobbyHint').textContent = !host ? 'En attente du lancement par l’hôte.'
            : el('beginRoom').disabled ? 'En attente des autres équipes…' : 'Vous pouvez lancer la partie ou attendre d’autres équipes.';
    }
    function renderGame(previous) {
        clearInterval(timer);
        Object.assign(state, {
            mode: 'team', players: room.players.map((p,i) => ({...p, color: TEAM_COLORS[i], avatar: TEAM_COLORS[i].avatar})),
            totalAsked: room.totalAsked, activePlayerIndex: room.activePlayerIndex,
            themeStats: room.themeStats, errors: room.errors || [], questionAnswered: !!room.answer
        });
        if (room.phase === 'finished') {
            preferences.track('finish_online');
            const reason = room.reason;
            session = null;
            leave();
            closeConfirmModal();
            showResults();
            if (reason) el('endSubtitle').textContent = reason;
            return;
        }
        const mine = room.me === room.activePlayerIndex;
        const host = room.me === room.host;
        const canPlay = mine && !room.pausedAt && !room.answer;
        el('gameScreen').classList.remove('hidden');
        el('endGameHeaderBtn').classList.remove('hidden');
        el('endGameHeaderBtn').textContent = host ? 'Terminer' : 'Quitter';
        const waiting = room.players.find(p => p.offlineUntil);
        message('turnInfo', 'Salon ' + room.code + ' · ' + (waiting ? 'Pause — reconnexion de ' + waiting.name
            : mine ? 'À votre équipe de jouer !' : 'Tour de ' + room.players[room.activePlayerIndex].name));
        state.currentQuestion = QUESTION_BANK[room.question];
        state.currentOptions = room.order.map(i => ({
            text: state.currentQuestion.options[i], isCorrect: i === state.currentQuestion.correct
        }));
        renderQuestion();
        if (room.answer) showAnswer(room.answer.option, room.answer, !previous?.answer);
        document.querySelectorAll('#optionsContainer button').forEach((button, i) => {
            button.disabled = !canPlay || room.removed.includes(i);
            if (room.removed.includes(i)) button.classList.add('opacity-20','line-through');
        });
        if (!canPlay) el('joker5050Btn').disabled = el('jokerSkipBtn').disabled = true;
        el('nextQuestionBtn').hidden = !!room.pausedAt || !(mine || host);
        deadline = Date.now() + room.remaining;
        function updateClock() {
            state.timeLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
            updateTimerUI();
        }
        updateClock();
        if (!room.pausedAt) timer = setInterval(updateClock, 500);
    }
    el('localMode').onclick = () => setOnline(false);
    el('onlineMode').onclick = () => setOnline(true);
    el('joinRoom').onclick = () => connect(el('roomInput').value.trim().toUpperCase());
    el('roomInput').onkeydown = event => { if (event.key === 'Enter') el('joinRoom').click(); };
    el('beginRoom').onclick = () => send('start');
    el('leaveRoom').onclick = resetToHome;
    el('copyRoom').onclick = async () => {
        try {
            await navigator.clipboard.writeText(location.origin + location.pathname + '#salon=' + room.code);
            el('copyRoom').textContent = 'Lien copié !';
            setTimeout(() => el('copyRoom').textContent = 'Copier le lien d’invitation', 2000);
        } catch { el('copyRoom').textContent = 'Partagez le code affiché ci-dessus'; }
    };
    function restore() {
        const code = location.hash.match(/^#salon=([A-HJ-NP-Z2-9]{6})$/)?.[1];
        let saved;
        try { saved = JSON.parse(sessionStorage.getItem('chrono_room')); } catch {}
        if (saved && Date.now() - saved.lastSeen > 1200000) saved = null;
        if (!code && !saved) return;
        setMode('team');
        setOnline(true);
        if (saved && (!code || code === saved.code)) connect(saved.code, saved);
        else {
            el('roomInput').value = code;
            el('teamName').focus();
        }
    }
    return { setOnline, connect, leave, send, restore,
        end: () => room.me === room.host ? send('end') : confirmReturnHome(),
        get active() { return !!session; }, get enabled() { return enabled; } };
})();
online.restore();
