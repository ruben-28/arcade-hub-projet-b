/* Memory Match uses a grid of buttons and a timer to track the player's progress. */
if (requireLogin()) {
  const board = document.getElementById('memoryGrid');
  const movesLabel = document.getElementById('memoryMoves');
  const pairsLabel = document.getElementById('memoryPairs');
  const timeLabel = document.getElementById('memoryTime');
  const message = document.getElementById('memoryMessage');

  // Each symbol appears twice. opened holds at most two { card, symbol, label } objects.
  const symbols = ['★', '♥', '☀', '◆', '♣', '♫', '☕', '☘'];
  let opened = [];
  let matched = 0;
  let moves = 0;
  let seconds = 0;
  let timer = null;
  let pending = null;
  let active = false;

  /** Display elapsed seconds as minutes and two-digit seconds. */
  function renderTime() {
    timeLabel.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }

  /** Cancel any pending flip and clear the board before a new game. */
  function resetGame() {
    clearInterval(timer);
    clearTimeout(pending);
    active = false;
    opened = [];
    matched = 0;
    moves = 0;
    seconds = 0;
    movesLabel.textContent = '0';
    pairsLabel.textContent = '0 / ' + symbols.length;
    renderTime();
    board.textContent = '';
    message.textContent = 'Press New game to begin.';
  }

  /** Duplicate each symbol and shuffle the deck with Fisher-Yates. */
  function shuffledDeck() {
    const cards = symbols.concat(symbols);
    for (let i = cards.length - 1; i > 0; i--) {
      const randomIndex = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[randomIndex]] = [cards[randomIndex], cards[i]];
    }
    return cards;
  }

  /** Build a button whose click handler remembers its own symbol. */
  function addCard(symbol, index) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'memory-card';
    card.textContent = '?';
    card.setAttribute('aria-label', 'Hidden card ' + (index + 1));
    card.addEventListener('click', () => flip(card, symbol));
    board.appendChild(card);
  }

  /** Start a new shuffled round and refresh the clock once per second. */
  function startGame() {
    if (!checkSession()) return;
    resetGame();
    active = true;
    message.textContent = 'Find all ' + symbols.length + ' pairs!';
    shuffledDeck().forEach(addCard);
    timer = setInterval(() => {
      seconds++;
      renderTime();
    }, 1000);
  }

  /** Turn the two different cards face down after the player has seen them. */
  function hidePair() {
    for (const item of opened) {
      item.card.textContent = '?';
      item.card.classList.remove('flipped');
      item.card.setAttribute('aria-label', item.label);
    }
    opened = [];
    pending = null;
  }

  /** Reveal at most two different cards and compare them once per move. */
  function flip(card, symbol) {
    if (!active || opened.length === 2 || card.disabled) return;
    if (opened.some(item => item.card === card)) return;

    const label = card.getAttribute('aria-label');
    card.textContent = symbol;
    card.setAttribute('aria-label', 'Revealed ' + symbol);
    card.classList.add('flipped');
    opened.push({ card, symbol, label });
    if (opened.length !== 2) return;

    moves++;
    movesLabel.textContent = moves;
    if (opened[0].symbol !== opened[1].symbol) {
      pending = setTimeout(hidePair, 850);
      return;
    }

    for (const item of opened) {
      item.card.disabled = true;
      item.card.classList.add('matched');
      item.card.setAttribute('aria-label', 'Matched ' + item.symbol);
    }
    opened = [];
    matched++;
    pairsLabel.textContent = matched + ' / ' + symbols.length;
    if (matched === symbols.length) finishGame();
  }

  /** Deduct five points per move and one per second, with a minimum score of ten. */
  function finishGame() {
    active = false;
    clearInterval(timer);
    const score = Math.max(10, 200 - moves * 5 - seconds);
    const detail = moves + ' moves in ' + seconds + ' seconds';
    if (!recordResult('Memory Match', score, detail)) return;
    message.textContent = 'You won! ' + detail + ', ' + score + ' points.';
  }

  document.getElementById('startMemory').addEventListener('click', startGame);
  document.getElementById('resetMemory').addEventListener('click', resetGame);
  resetGame();
}
