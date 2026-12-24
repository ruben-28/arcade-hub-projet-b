// Inscription et connexion via common.js
const loginForm = document.getElementById('loginForm'); // Formulaire de connexion
const registerForm = document.getElementById('registerForm'); // Formulaire d’inscription
const MAX_ATTEMPTS = 3; // Limite des essais
const LOCK_TIME = 2 * 60 * 1000; // Deux minutes en millisecondes

if (currentUser()) { // Session déjà ouverte ?
  location.replace('dashboard.html'); // Accès direct au tableau de bord
} else if (registerForm) { // Page d’inscription
  registerForm.addEventListener('submit', registerPlayer); // Traite la création du compte
} else if (loginForm) { // Page de connexion
  loginForm.addEventListener('submit', signIn); // Traite la connexion
  if (new URLSearchParams(location.search).get('reason') === 'expired') { // Vérifie le motif du retour
    document.getElementById('loginMessage').textContent = // Prépare le message de connexion
      'Your session ended. Sign in again to play. Unfinished games were not saved.'; // Signale la session expirée
  } // Fin du bloc
} // Fin du bloc

/** Vérifie les champs et les doublons. */
function registerPlayer(event) { // Crée un profil
  event.preventDefault(); // Évite le rechargement
  const firstName = document.getElementById('firstName').value.trim(); // Nettoie le prénom
  const lastName = document.getElementById('lastName').value.trim(); // Nettoie le nom
  const email = document.getElementById('registerEmail').value.trim().toLowerCase(); // Uniformise le courriel
  const password = document.getElementById('registerPassword').value; // Lit le mot de passe
  const confirm = document.getElementById('confirmPassword').value; // Lit la confirmation
  const message = document.getElementById('registerMessage'); // Zone de retour
  const users = getUsers(); // Charge les comptes

  if (!firstName || !lastName) { // Nom ou prénom absent ?
    message.textContent = 'Enter both your first and last names.'; // Demande les deux champs
  } else if (password.trim().length < 6) { // Compte les caractères hors espaces externes
    message.textContent = 'Use at least 6 characters without counting outer spaces.'; // Rappelle la longueur minimale
  } else if (password !== confirm) { // Compare les deux saisies
    message.textContent = 'Passwords do not match.'; // Signale la différence
  } else if (users.some(user => user.email === email)) { // Recherche un compte existant
    message.textContent = 'Email already registered.'; // Signale le doublon
  } else { // Saisie valide
    // Le courriel identifie le compte.
    // Mot de passe en clair, utiliser un exemple fictif.
    const user = { // Prépare le profil
      name: firstName + ' ' + lastName, // Assemble le nom complet
      email: email, // Courriel du compte
      password: password, // Mot de passe local
      attempts: 0, // Aucun échec
      lockedUntil: 0, // Aucun blocage
      registered: new Date().toISOString(), // Date de création
      lastLogin: null // Première connexion à venir
    }; // Fin du profil
    users.push(user); // Ajoute le joueur
    saveUsers(users); // Enregistre la liste
    openDashboard(user, users, message); // Ouvre la session
  } // Fin du bloc
} // Fin de registerPlayer

/** Actualise la dernière connexion réussie. */
function openDashboard(user, users, message) { // Prépare l’accès au tableau de bord
  if (!setSession(user.email)) { // Échec de création de session ?
    message.textContent = 'Account saved. Allow cookies and use the sign-in page.'; // Demande d’autoriser les cookies
    return; // Interrompt la connexion
  } // Fin du bloc
  user.attempts = 0; // Efface les échecs
  user.lockedUntil = 0; // Lève le blocage
  user.lastLogin = new Date().toISOString(); // Date la connexion
  saveUsers(users); // Sauvegarde le profil
  location.replace('dashboard.html'); // Affiche le tableau de bord
} // Fin de openDashboard

/** Bloque le compte deux minutes après trois échecs. */
function signIn(event) { // Vérifie les identifiants
  event.preventDefault(); // Évite le rechargement
  const email = document.getElementById('loginEmail').value.trim().toLowerCase(); // Uniformise le courriel
  const password = document.getElementById('loginPassword').value; // Lit le mot de passe
  const message = document.getElementById('loginMessage'); // Zone de retour
  const users = getUsers(); // Charge les profils
  const user = users.find(item => item.email === email); // Recherche le compte

  if (!user) { // Compte inconnu ?
    message.textContent = 'Incorrect email or password.'; // Signale un échec générique
    return; // Arrête la vérification
  } // Fin du bloc

  if (user.lockedUntil > Date.now()) { // Blocage encore actif ?
    const seconds = Math.ceil((user.lockedUntil - Date.now()) / 1000); // Arrondit le délai restant à la seconde supérieure
    message.textContent = 'Account locked. Try again in ' + seconds + ' seconds.'; // Affiche le temps d’attente
    return; // Refuse cet essai
  } // Fin du bloc

  if (user.password !== password) { // Mot de passe incorrect ?
    user.attempts++; // Compte cet échec
    if (user.attempts >= MAX_ATTEMPTS) { // Limite atteinte ?
      user.lockedUntil = Date.now() + LOCK_TIME; // Fixe la fin du blocage
      user.attempts = 0; // Réinitialise les essais
      message.textContent = 'Too many attempts. Account locked for 2 minutes.'; // Annonce le blocage
    } else { // Essais encore possibles
      const remaining = MAX_ATTEMPTS - user.attempts; // Calcule les essais restants
      message.textContent = 'Incorrect password. Attempts left: ' + remaining + '.'; // Affiche le nombre restant
    } // Fin du bloc
    saveUsers(users); // Conserve les échecs
    return; // Interrompt la connexion
  } // Fin du bloc

  openDashboard(user, users, message); // Connecte le joueur
} // Fin de signIn
