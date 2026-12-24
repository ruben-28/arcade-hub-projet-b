// Grille de cartes et chronomètre.
if (requireLogin()) { // Exige une connexion
  const board = document.getElementById('memoryGrid'); // Grille de jeu
  const movesLabel = document.getElementById('memoryMoves'); // Compteur de coups
  const pairsLabel = document.getElementById('memoryPairs'); // Compteur de paires
  const timeLabel = document.getElementById('memoryTime'); // Chronomètre affiché
  const message = document.getElementById('memoryMessage'); // Zone de retour

  // Deux exemplaires par symbole, deux cartes ouvertes au maximum.
  const symbols = ['★', '♥', '☀', '◆', '♣', '♫', '☕', '☘']; // Huit symboles distincts
  let opened = []; // Cartes retournées
  let matched = 0; // Paires trouvées
  let moves = 0; // Coups joués
  let seconds = 0; // Temps écoulé
  let timer = null; // Minuterie du jeu
  let pending = null; // Retournement en attente
  let active = false; // Partie inactive

  /** Temps en minutes et secondes. */
  function renderTime() { // Actualise le chronomètre
    timeLabel.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'); // Affiche les secondes sur deux chiffres
  } // Fin de renderTime

  /** Annule les actions en attente et vide la grille. */
  function resetGame() { // Réinitialise la partie
    clearInterval(timer); // Arrête le chronomètre
    clearTimeout(pending); // Annule le retournement différé
    active = false; // Bloque les coups
    opened = []; // Oublie les cartes ouvertes
    matched = 0; // Efface les paires
    moves = 0; // Efface les coups
    seconds = 0; // Remet le temps à zéro
    movesLabel.textContent = '0'; // Affiche zéro coup
    pairsLabel.textContent = '0 / ' + symbols.length; // Affiche le nombre de paires à trouver
    renderTime(); // Actualise le temps
    board.textContent = ''; // Retire les cartes
    message.textContent = 'Press New game to begin.'; // Invite à commencer
  } // Fin de resetGame

  /** Mélange de Fisher-Yates. */
  function shuffledDeck() { // Prépare le paquet
    const cards = symbols.concat(symbols); // Double chaque symbole
    for (let i = cards.length - 1; i > 0; i--) { // Parcourt le paquet à rebours
      const randomIndex = Math.floor(Math.random() * (i + 1)); // Tire un indice de zéro à i
      [cards[i], cards[randomIndex]] = [cards[randomIndex], cards[i]]; // Échange les deux cartes
    } // Fin de la boucle
    return cards; // Renvoie le paquet mélangé
  } // Fin de shuffledDeck

  /** Chaque bouton conserve son symbole au clic. */
  function addCard(symbol, index) { // Ajoute une carte
    const card = document.createElement('button'); // Crée un bouton
    card.type = 'button'; // Évite la soumission d’un formulaire
    card.className = 'memory-card'; // Applique le style des cartes
    card.textContent = '?'; // Cache le symbole
    card.setAttribute('aria-label', 'Hidden card ' + (index + 1)); // Numérote la carte pour les lecteurs d’écran
    card.addEventListener('click', () => flip(card, symbol)); // Retourne la carte au clic
    board.appendChild(card); // Insère la carte dans la grille
  } // Fin de addCard

  /** Nouveau paquet et chronomètre. */
  function startGame() { // Lance la partie
    if (!checkSession()) return; // Vérifie la session
    resetGame(); // Efface la partie précédente
    active = true; // Autorise les coups
    message.textContent = 'Find all ' + symbols.length + ' pairs!'; // Annonce l’objectif
    shuffledDeck().forEach(addCard); // Ajoute les cartes mélangées
    timer = setInterval(() => { // Démarre le chronomètre
      seconds++; // Compte une seconde
      renderTime(); // Actualise le temps
    }, 1000); // Répète chaque seconde
  } // Fin de startGame

  /** Masque les cartes différentes après un délai. */
  function hidePair() { // Referme les deux cartes
    for (const item of opened) { // Parcourt les cartes visibles
      item.card.textContent = '?'; // Cache le symbole
      item.card.classList.remove('flipped'); // Retire le style visible
      item.card.setAttribute('aria-label', item.label); // Restaure le libellé initial
    } // Fin de la boucle
    opened = []; // Libère la sélection
    pending = null; // Efface la référence au délai
  } // Fin de hidePair

  /** Compare deux cartes distinctes par coup. */
  function flip(card, symbol) { // Révèle une carte
    if (!active || opened.length === 2 || card.disabled) return; // Vérifie que la carte est jouable
    if (opened.some(item => item.card === card)) return; // Évite de choisir deux fois la même carte

    const label = card.getAttribute('aria-label'); // Mémorise le libellé initial
    card.textContent = symbol; // Montre le symbole
    card.setAttribute('aria-label', 'Revealed ' + symbol); // Annonce le symbole au lecteur d’écran
    card.classList.add('flipped'); // Applique le style visible
    opened.push({ card, symbol, label }); // Mémorise la carte ouverte
    if (opened.length !== 2) return; // Attend la seconde carte

    moves++; // Compte un coup
    movesLabel.textContent = moves; // Actualise le compteur
    if (opened[0].symbol !== opened[1].symbol) { // Symboles différents ?
      pending = setTimeout(hidePair, 850); // Masque les cartes après 850 ms
      return; // Attend le prochain coup
    } // Fin du bloc

    for (const item of opened) { // Parcourt la paire trouvée
      item.card.disabled = true; // Bloque les clics
      item.card.classList.add('matched'); // Marque la réussite
      item.card.setAttribute('aria-label', 'Matched ' + item.symbol); // Annonce la paire au lecteur d’écran
    } // Fin de la boucle
    opened = []; // Libère la sélection
    matched++; // Compte la paire
    pairsLabel.textContent = matched + ' / ' + symbols.length; // Affiche la progression
    if (matched === symbols.length) finishGame(); // Détecte la victoire
  } // Fin de flip

  /** Retire cinq points par coup et un par seconde. */
  function finishGame() { // Termine la partie
    active = false; // Bloque les coups
    clearInterval(timer); // Arrête le chronomètre
    const score = Math.max(10, 200 - moves * 5 - seconds); // Garantit au moins dix points
    const detail = moves + ' moves in ' + seconds + ' seconds'; // Résume les coups et la durée
    if (!recordResult('Memory Match', score, detail)) return; // Vérifie la sauvegarde
    message.textContent = 'You won! ' + detail + ', ' + score + ' points.'; // Annonce la victoire et le score
  } // Fin de finishGame

  document.getElementById('startMemory').addEventListener('click', startGame); // Relie le bouton au départ
  document.getElementById('resetMemory').addEventListener('click', resetGame); // Relie le bouton à la remise à zéro
  resetGame(); // Initialise la grille
} // Fin du bloc
