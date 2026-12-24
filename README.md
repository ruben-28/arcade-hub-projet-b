# Arcade Hub

Arcade Hub is a browser-based game platform built with HTML, CSS and vanilla JavaScript. It uses the DOM for gameplay and stores player profiles and results in the browser.

## Project structure

| Page | Responsibility | Script |
| --- | --- | --- |
| `html/index.html` | Sign-in and failed login attempts | `js/auth.js` |
| `html/register.html` | Account creation and input validation | `js/auth.js` |
| `html/dashboard.html` | Game selection, player statistics and score history | `js/dashboard.js` |
| `html/catch.html` | Target movement, countdown and scoring | `js/catch.js` |
| `html/memory.html` | Card shuffling, pair matching and scoring | `js/memory.js` |

Every page loads `js/common.js` first for shared storage, session management and result recording. The pages share `css/style.css` and use SVG illustrations from `img/`.

## Browser storage

| Key | Storage | Data |
| --- | --- | --- |
| `arcade_users` | `localStorage` | Player names, email addresses, passwords, failed attempts, lockout deadlines, registration dates and last login times |
| `arcade_session` | `localStorage` | Player email, random session ID and expiration timestamp in milliseconds |
| `arcade_results` | `localStorage` | Player email and name, game, score, round details and completion date |
| `arcade_login` | Cookie | Session ID with a one-hour lifetime over HTTP or HTTPS |

## Authentication and sessions

Email addresses are normalized to lowercase. Three consecutive incorrect passwords lock the account for two minutes. Sessions expire after one hour. Over HTTP or HTTPS, the cookie must match the session ID in `localStorage`. A round is saved only if the original session is still valid.

**Security limitation** — Passwords are stored in plain text. Anyone with access to the browser profile can read or modify the stored data.

## Game logic

### Catch the Star

Each round lasts 30 seconds. The target moves after every hit and at regular intervals determined by the difficulty level.

| Difficulty | Movement interval | Points per hit |
| --- | ---: | ---: |
| Easy | 1,400 ms | 1 |
| Medium | 900 ms | 2 |
| Hard | 500 ms | 3 |

### Memory Match

The game shuffles eight pairs using the Fisher–Yates algorithm. Each two-card attempt counts as one move. Unmatched cards turn face down after 850 ms. The round ends when all eight pairs are matched.

The final score is `Math.max(10, 200 - moves * 5 - seconds)`.

## Score history

The dashboard calculates personal statistics from all completed rounds. The history shows the 15 most recent results for all players or the current player, depending on the selected filter.
