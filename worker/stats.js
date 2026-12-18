import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';

const key = readFileSync(homedir() + '/.config/jeu-histoire/stats-key', 'utf8').trim();
const response = await fetch('https://jeu-histoire-rooms.stage12.workers.dev/stats', {
    headers: { Authorization: 'Bearer ' + key },
    redirect: 'error'
});
if (!response.ok) throw Error('Statistiques indisponibles (' + response.status + ')');
const totals = await response.json();
if (totals.length) console.table(totals);
else console.log('Aucune statistique enregistrée pour le moment.');
