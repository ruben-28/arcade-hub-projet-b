// Attraper une étoile avant la fin du temps imparti.
if (requireLogin()) { // Vérifie la connexion
  const arena = document.getElementById('catchArena'); // Zone de jeu
  const star = document.getElementById('starTarget'); // Étoile cliquable
  const start = document.getElementById('startCatch'); // Bouton de départ
  const reset = document.getElementById('resetCatch'); // Bouton de remise à zéro
  const level = document.getElementById('difficulty'); // Choix du niveau
  const scoreLabel = document.getElementById('catchScore'); // Affichage du score
  const timeLabel = document.getElementById('catchTime'); // Temps restant
  const bestLabel = document.getElementById('catchBest'); // Record personnel
  const message = document.getElementById('catchMessage'); // Bilan de la manche
  const hint = document.getElementById('arenaMessage'); // Consigne de jeu
  // Délai en millisecondes et points par capture.
  const difficulties = { // Paramètres des niveaux
    easy: { speed: 1400, points: 1 }, // Facile, un point
    medium: { speed: 900, points: 2 }, // Moyen, deux points
    hard: { speed: 500, points: 3 } // Difficile, trois points
  }; // Fin des niveaux

  // Deux minuteries indépendantes.
  let score = 0; // Score initial
  let seconds = 30; // Durée en secondes
  let running = false; // Manche inactive
  let clock = null; // Minuterie du décompte
  let motion = null; // Minuterie des déplacements

  /** Record personnel tous niveaux confondus. */
  function updateBest() { // Actualise le record
    const user = currentUser(); // Identifie le joueur
    if (!user) return; // Ignore les sessions absentes
    const scores = getResults().filter(item => // Filtre les résultats
      item.email === user.email && item.game === 'Catch the Star' // Garde ce joueur et ce jeu
    ); // Fin du filtre
    bestLabel.textContent = scores.length ? Math.max(...scores.map(item => item.score)) : '—'; // Affiche le maximum ou un tiret
  } // Fin de updateBest

  /** Garde toute l’étoile dans la zone. */
  function moveStar() { // Déplace la cible
    const maxX = arena.clientWidth - star.offsetWidth - 8; // Limite horizontale avec marge
    const maxY = arena.clientHeight - star.offsetHeight - 8; // Limite verticale avec marge
    star.style.left = Math.max(0, Math.random() * maxX) + 'px'; // Tire une abscisse positive ou nulle
    star.style.top = Math.max(0, Math.random() * maxY) + 'px'; // Tire une ordonnée positive ou nulle
  } // Fin de moveStar

  /** Une manche annulée ne compte pas. */
  function stopGame(save) { // Termine la manche
    if (!running) return; // Ignore un second arrêt
    running = false; // Suspend les captures
    clearInterval(clock); // Arrête le décompte
    clearInterval(motion); // Arrête les déplacements
    star.hidden = true; // Masque la cible
    start.disabled = false; // Autorise une nouvelle manche
    level.disabled = false; // Déverrouille le niveau
    hint.textContent = save ? 'Round finished — play again!' : 'Choose a difficulty and press Start.'; // Adapte la consigne au résultat
    if (save) { // Manche à enregistrer ?
      if (!recordResult('Catch the Star', score, level.value)) return; // Vérifie la sauvegarde du score
      message.textContent = 'Well played! Final score: ' + score + '.'; // Annonce le score final
      updateBest(); // Actualise le record
    } // Fin du bloc
  } // Fin de stopGame

  /** Lance trente secondes à niveau fixe. */
  function startGame() { // Démarre la manche
    if (!checkSession()) return; // Exige une session valide
    stopGame(false); // Annule la manche précédente
    score = 0; // Remet le score à zéro
    seconds = 30; // Rétablit la durée
    running = true; // Autorise les captures
    scoreLabel.textContent = score; // Affiche le score
    timeLabel.textContent = seconds; // Affiche le temps
    message.textContent = ''; // Efface le bilan
    hint.textContent = 'Catch the star!'; // Invite à jouer
    star.hidden = false; // Montre la cible
    start.disabled = true; // Bloque un second départ
    level.disabled = true; // Fige le niveau
    moveStar(); // Place l’étoile
    const speed = difficulties[level.value].speed; // Lit le délai du niveau
    motion = setInterval(moveStar, speed); // Programme les déplacements
    clock = setInterval(countDown, 1000); // Décompte chaque seconde
  } // Fin de startGame

  /** Termine la manche à zéro. */
  function countDown() { // Actualise le décompte
    seconds--; // Retire une seconde
    timeLabel.textContent = seconds; // Affiche le temps
    if (seconds <= 0) stopGame(true); // Arrête et sauvegarde
  } // Fin de countDown

  /** Chaque capture déplace la cible. */
  function catchStar() { // Traite une capture
    if (!running) return; // Ignore les clics hors manche
    score += difficulties[level.value].points; // Ajoute les points du niveau
    scoreLabel.textContent = score; // Actualise le score
    moveStar(); // Déplace la cible
  } // Fin de catchStar

  /** Rétablit les compteurs sans sauvegarde. */
  function resetGame() { // Réinitialise le jeu
    stopGame(false); // Annule la manche
    score = 0; // Efface les points
    seconds = 30; // Rétablit la durée
    scoreLabel.textContent = score; // Affiche zéro
    timeLabel.textContent = seconds; // Affiche la durée
    hint.textContent = 'Choose a difficulty and press Start.'; // Rappelle la consigne
    message.textContent = 'Round reset.'; // Confirme la remise à zéro
  } // Fin de resetGame

  star.addEventListener('click', catchStar); // Détecte une capture
  start.addEventListener('click', startGame); // Relie le bouton au départ
  reset.addEventListener('click', resetGame); // Relie le bouton à la remise à zéro
  star.hidden = true; // Cache la cible au chargement
  updateBest(); // Affiche le record initial
} // Fin du bloc
