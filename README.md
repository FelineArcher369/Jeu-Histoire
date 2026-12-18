# ChronoRévision

[Ouvrir le jeu](https://jeu-histoire-pearl.vercel.app/)

Dans **En Équipe → En ligne**, choisissez un nom, le thème et la durée, puis **Créer un salon**. Partagez le code à six caractères ou le lien. Chaque équipe rejoint depuis son appareil. L’hôte lance la partie dès que deux à quatre équipes sont présentes. **Même écran** reste disponible.

Le site statique est sur Vercel. Cloudflare gère les salons et le chronomètre. L’onglet garde une clé de reconnexion dans sessionStorage, distincte des statistiques. Un salon en attente expire après 20 minutes. En jeu, une déconnexion met le chrono en pause jusqu’à 45 secondes. Le serveur supprime le salon deux minutes après la fin.

Les cookies chrono_sound et chrono_stats gardent le réglage du son et le choix des statistiques pendant 180 jours. Le bouton **Gérer les cookies** permet de changer ce choix. Seuls les appareils ayant accepté envoient des événements de visite, de début et de fin de partie. En ligne, chaque appareil participant compte séparément. Les totaux quotidiens sont conservés 30 jours.

## Développement

Avec Node.js 22, lancez `npm ci --prefix worker`, puis `npm run dev --prefix worker`. Dans un autre terminal, lancez `python3 -m http.server 8257 --bind 127.0.0.1` et ouvrez http://127.0.0.1:8257. Le Worker local écoute sur le port 8796.

- `npm test --prefix worker` vérifie les règles.
- `npm run stats --prefix worker` affiche les totaux privés depuis le Mac configuré. La clé de lecture locale est dans `~/.config/jeu-histoire/stats-key` et correspond au secret Cloudflare `STATS_KEY`. Ne la publiez pas.
- Après une modification du serveur ou de quiz.js, redéployez aussi le Worker avec `npm run deploy --prefix worker`. Les domaines autorisés se trouvent dans worker/worker.js.
