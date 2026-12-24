# Arcade Hub <!-- Titre du projet -->

Arcade Hub is a browser-based game platform built with HTML, CSS and vanilla JavaScript. It uses the DOM for gameplay and stores player profiles and results in the browser. <!-- Présentation de la plateforme -->

## Project structure <!-- Organisation des fichiers -->

| Page | Responsibility | Script <!-- Pages et scripts associés --> |
| --- | --- | --- |
| `html/index.html` | Sign-in and failed login attempts | `js/auth.js` <!-- Connexion et échecs --> |
| `html/register.html` | Account creation and input validation | `js/auth.js` <!-- Création du profil --> |
| `html/dashboard.html` | Game selection, player statistics and score history | `js/dashboard.js` <!-- Statistiques et historique --> |
| `html/catch.html` | Target movement, countdown and scoring | `js/catch.js` <!-- Jeu de vitesse --> |
| `html/memory.html` | Card shuffling, pair matching and scoring | `js/memory.js` <!-- Jeu de mémoire --> |

Every page loads `js/common.js` first for shared storage, session management and result recording. The pages share `css/style.css` and use SVG illustrations from `img/`. <!-- Ressources communes -->

## Browser storage <!-- Données du navigateur -->

| Key | Storage | Data <!-- Clés et contenus --> |
| --- | --- | --- |
| `arcade_users` | `localStorage` | Player names, email addresses, passwords, failed attempts, lockout deadlines, registration dates and last login times <!-- Profils locaux --> |
| `arcade_session` | `localStorage` | Player email, random session ID and expiration timestamp in milliseconds <!-- Session active --> |
| `arcade_results` | `localStorage` | Player email and name, game, score, round details and completion date <!-- Parties terminées --> |
| `arcade_login` | Cookie | Session ID with a one-hour lifetime over HTTP or HTTPS <!-- Cookie de connexion --> |

## Authentication and sessions <!-- Gestion des accès -->

Email addresses are normalized to lowercase. Three consecutive incorrect passwords lock the account for two minutes. Sessions expire after one hour. Over HTTP or HTTPS, the cookie must match the session ID in `localStorage`. A round is saved only if the original session is still valid. <!-- Blocage et expiration -->

**Security limitation** — Passwords are stored in plain text. Anyone with access to the browser profile can read or modify the stored data. <!-- Risque des mots de passe en clair -->

## Game logic <!-- Règles des jeux -->

### Catch the Star <!-- Jeu de vitesse -->

Each round lasts 30 seconds. The target moves after every hit and at regular intervals determined by the difficulty level. <!-- Durée et mouvement -->

| Difficulty | Movement interval | Points per hit <!-- Barème par niveau --> |
| --- | ---: | ---: |
| Easy | 1,400 ms | 1 <!-- Niveau facile --> |
| Medium | 900 ms | 2 <!-- Niveau moyen --> |
| Hard | 500 ms | 3 <!-- Niveau difficile --> |

### Memory Match <!-- Jeu de mémoire -->

The game shuffles eight pairs using the Fisher–Yates algorithm. Each two-card attempt counts as one move. Unmatched cards turn face down after 850 ms. The round ends when all eight pairs are matched. <!-- Mélange et comparaison -->

The final score is `Math.max(10, 200 - moves * 5 - seconds)`. <!-- Calcul du score -->

## Score history <!-- Historique des parties -->

The dashboard calculates personal statistics from all completed rounds. The history shows the 15 most recent results for all players or the current player, depending on the selected filter. <!-- Totaux et filtre des quinze derniers scores -->
