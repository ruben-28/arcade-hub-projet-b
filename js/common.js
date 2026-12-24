// Stockage et sessions des cinq pages.
const USERS_KEY = 'arcade_users'; // Clé des profils
const SESSION_KEY = 'arcade_session'; // Clé de session
const RESULTS_KEY = 'arcade_results'; // Clé des scores
const SESSION_SECONDS = 3600; // Une heure en secondes
const USE_COOKIE = location.protocol !== 'file:'; // Désactive le cookie en mode fichier

// La page garde sa session malgré les changements d’onglet.
let pageSessionId = null; // Identifiant initial

/** Une lecture impossible renvoie null. */
function readStored(key) { // Lit une clé locale
  try { // Tente le décodage
    return JSON.parse(localStorage.getItem(key)); // Convertit le JSON
  } catch (error) { // Intercepte une erreur de lecture
    return null; // Indique l’absence de données
  } // Fin du bloc
} // Fin de readStored

/** Profils et compteurs d’échecs. */
function getUsers() { // Récupère les joueurs
  const users = readStored(USERS_KEY); // Lit les profils
  return Array.isArray(users) ? users : []; // Prévoit une liste vide
} // Fin de getUsers

/** Sauvegarde après inscription ou tentative. */
function saveUsers(users) { // Enregistre les profils
  localStorage.setItem(USERS_KEY, JSON.stringify(users)); // Stocke la liste en JSON
} // Fin de saveUsers

/** Manches terminées par ordre de sauvegarde. */
function getResults() { // Récupère l’historique
  const results = readStored(RESULTS_KEY); // Lit les résultats
  return Array.isArray(results) ? results : []; // Prévoit une liste vide
} // Fin de getResults

/** Vérifie la valeur exacte du cookie. */
function hasLoginCookie(id) { // Contrôle le cookie de session
  const expected = 'arcade_login=' + id; // Construit la valeur attendue
  return document.cookie.split(';').some(cookie => cookie.trim() === expected); // Compare chaque cookie sans espaces externes
} // Fin de hasLoginCookie

/** Conserve les scores à la déconnexion. */
function clearSession() { // Supprime la session
  localStorage.removeItem(SESSION_KEY); // Efface les données de session
  if (USE_COOKIE) { // Cookie utilisé ?
    document.cookie = 'arcade_login=; Max-Age=0; Path=/; SameSite=Lax'; // Expire le cookie immédiatement
  } // Fin du bloc
} // Fin de clearSession

/** Session d’une heure sous réserve d’acceptation du cookie. */
function setSession(email) { // Ouvre une session
  const randomNumbers = crypto.getRandomValues(new Uint32Array(4)); // Tire quatre entiers aléatoires

  // L’identifiant relie la session au cookie.
  const session = { // Prépare la session
    id: randomNumbers.join('-'), // Assemble l’identifiant
    email: email, // Associe le compte
    expires: Date.now() + SESSION_SECONDS * 1000 // Calcule l’expiration en millisecondes
  }; // Fin de la session à stocker

  // En mode fichier, seule la date limite s’applique au délai.
  if (USE_COOKIE) { // Mode web ?
    document.cookie = 'arcade_login=' + session.id + // Définit le cookie
      '; Max-Age=' + SESSION_SECONDS + '; Path=/; SameSite=Lax'; // Précise durée, portée et règle SameSite
    if (!hasLoginCookie(session.id)) return false; // Détecte un refus du navigateur
  } // Fin du bloc

  localStorage.setItem(SESSION_KEY, JSON.stringify(session)); // Enregistre la session locale
  return true; // Confirme l’ouverture
} // Fin de setSession

/** Renvoie le joueur de la session de cette page. */
function currentUser() { // Identifie le joueur
  const session = readStored(SESSION_KEY); // Charge la session
  if (!session) return null; // Aucune session

  // Évite d’attribuer une partie à un autre compte.
  if (pageSessionId && pageSessionId !== session.id) return null; // Refuse une session remplacée

  if (!session.id || !Number.isFinite(session.expires) || // Vérifie l’identifiant et la date
      session.expires <= Date.now() || (USE_COOKIE && !hasLoginCookie(session.id))) { // Détecte une expiration ou un cookie absent
    clearSession(); // Efface la session invalide
    return null; // Indique l’absence de joueur
  } // Fin du bloc

  return getUsers().find(user => user.email === session.email) || null; // Recherche le profil par courriel
} // Fin de currentUser

/** Renvoie à la connexion si nécessaire. */
function checkSession() { // Contrôle l’accès
  if (currentUser()) return true; // Autorise le joueur connecté
  location.replace('index.html?reason=expired'); // Signale l’expiration à la page de connexion
  return false; // Refuse l’accès
} // Fin de checkSession

/** Surveille la session tant que la page reste ouverte. */
function requireLogin() { // Protège la page
  if (!checkSession()) return false; // Bloque les visiteurs déconnectés
  const session = readStored(SESSION_KEY); // Lit la session valide
  pageSessionId = session.id; // Mémorise son identifiant
  setTimeout(checkSession, Math.max(0, session.expires - Date.now())); // Programme un contrôle à l’expiration
  window.addEventListener('pageshow', checkSession); // Contrôle au retour sur la page
  window.addEventListener('focus', checkSession); // Contrôle au retour du focus
  window.addEventListener('storage', checkSession); // Contrôle les changements des autres onglets
  return true; // Autorise l’initialisation
} // Fin de requireLogin

/** Préserve toute session ouverte depuis un autre onglet entre-temps. */
function logout() { // Déconnecte le joueur
  if (currentUser()) clearSession(); // Efface la session si elle correspond
  location.replace('index.html'); // Revient à la connexion
} // Fin de logout

/** Vérifie que le joueur initial est encore connecté. */
function recordResult(game, score, detail) { // Enregistre une manche
  const user = currentUser(); // Identifie le joueur
  if (!user) { // Session perdue ?
    location.replace('index.html?reason=expired'); // Revient à la connexion
    return false; // Signale l’échec
  } // Fin du bloc

  // Chaque résultat conserve son contexte.
  const results = getResults(); // Charge l’historique
  results.push({ // Ajoute une entrée
    email: user.email, // Identifiant du joueur
    name: user.name, // Nom affiché
    game: game, // Titre du jeu
    score: score, // Points obtenus
    detail: detail, // Niveau ou bilan
    date: new Date().toISOString() // Date de fin
  }); // Fin de l’entrée
  localStorage.setItem(RESULTS_KEY, JSON.stringify(results)); // Sauvegarde l’historique
  return true; // Confirme l’ajout
} // Fin de recordResult

/** Affiche la date locale dans l’ordre jour, mois, année. */
function formatDate(date) { // Formate la date
  return new Date(date).toLocaleString('en-GB'); // Utilise le format britannique
} // Fin de formatDate
