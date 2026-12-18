import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';

const [command, filter, ...extra] = process.argv.slice(2);
const matches = command === 'matches';
const url = new URL('https://jeu-histoire-rooms.stage12.workers.dev/stats');
if (command && !matches || extra.length) throw Error('Usage: node stats.js [matches [CODE | ID]]');
if (matches) {
    url.pathname += '/matches';
    if (filter && /^[A-HJ-NP-Z2-9]{6}$/i.test(filter)) url.searchParams.set('room', filter.toUpperCase());
    else if (filter && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(filter)) url.searchParams.set('match', filter.toLowerCase());
    else if (filter) throw Error('Code de salon ou identifiant de partie invalide.');
}

const key = readFileSync(homedir() + '/.config/jeu-histoire/stats-key', 'utf8').trim();
const response = await fetch(url, {
    headers: { Authorization: 'Bearer ' + key },
    redirect: 'error'
});
if (!response.ok) throw Error('Statistiques indisponibles (' + response.status + ')');
const data = await response.json();
const rows = matches ? data.teams : data;
if (rows.length) console.table(rows);
else console.log('Aucune statistique enregistrée pour le moment.');
if (data.events?.length) {
    console.table(data.events.map(({ at_ms, ...e }) => ({ utc: new Date(at_ms).toISOString(), ...e })));
}
