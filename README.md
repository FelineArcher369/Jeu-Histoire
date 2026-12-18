# ChronoRévision

[Ouvrir le jeu](https://jeu-histoire-pearl.vercel.app/)

Dans **En Équipe → En ligne**, choisissez un nom, le thème et la durée, puis **Créer un salon**. Partagez le code à six caractères ou le lien. Chaque équipe rejoint depuis son appareil. L’hôte lance la partie dès que deux à quatre équipes sont présentes. **Même écran** reste disponible.

Le site statique est sur Vercel. Cloudflare gère les salons et le chronomètre. L’onglet garde une clé de reconnexion dans sessionStorage, distincte des statistiques. Un salon en attente expire après 20 minutes. En jeu, une déconnexion met le chrono en pause jusqu’à 45 secondes. Le serveur supprime le salon deux minutes après la fin.

Les cookies chrono_sound et chrono_stats gardent le réglage du son et le choix des statistiques pendant 180 jours. Le bouton **Gérer les cookies** permet de changer ce choix. Seuls les appareils ayant accepté envoient des événements de visite, de début et de fin de partie. En ligne, chaque appareil participant compte séparément. Les totaux quotidiens sont conservés 30 jours.

### Statistiques du matériel

**Accepter** autorise les statistiques du jeu et les catégories de matériel. Le consentement précédent aux statistiques du jeu seul ne suffit plus. **Refuser** coupe les prochains envois et conserve ce choix. Le détail de l’appareil reste consultable localement avant de choisir.

Chaque visite acceptée ajoute au plus une unité par catégorie disponible. Le Worker conserve des totaux séparés par jour UTC pendant 30 jours. Les mesures brutes, le modèle de carte graphique et les informations de compte restent exclus des compteurs. Plusieurs visites du même appareil comptent plusieurs fois.

| Compteur | Catégories |
| --- | --- |
| `hw_cpu` | `small` 1–4, `mid` 5–8, `large` 9 processeurs logiques ou plus |
| `hw_ram` | `small` jusqu’à 2 Gio, `mid` plus de 2 à 4 Gio, `large` plus de 4 Gio estimés |
| `hw_screen` | Grand côté en pixels CSS, `small` sous 1 024, `mid` de 1 024 à 1 919, `large` à partir de 1 920 |
| `hw_density` | Rapport de pixels, `standard` jusqu’à 1×, `high` au-delà |
| `hw_touch` | Écran tactile, `yes` ou `no` |
| `hw_gl` | WebGL disponible, `v1`, `v2` ou `off` |
| `hw_webgpu` | Présence de l’API WebGPU, `yes` ou `no` |

## Développement

Avec Node.js 22, lancez `npm ci --prefix worker`, puis `npm run dev --prefix worker`. Dans un autre terminal, lancez `python3 -m http.server 8257 --bind 127.0.0.1` et ouvrez http://127.0.0.1:8257. Le Worker local écoute sur le port 8796.

- `npm test --prefix worker` vérifie les règles.
- `npm run stats --prefix worker` affiche les totaux privés depuis le Mac configuré. La clé de lecture locale est dans `~/.config/jeu-histoire/stats-key` et correspond au secret Cloudflare `STATS_KEY`. Ne la publiez pas.
- Après une modification du serveur ou de quiz.js, redéployez aussi le Worker avec `npm run deploy --prefix worker`. Les domaines autorisés se trouvent dans worker/worker.js.
