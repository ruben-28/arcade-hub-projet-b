/* Game one: tap a moving target during a timed round. */
if (requireLogin()) {
  const arena = document.getElementById('catchArena');
  const star = document.getElementById('starTarget');
  const start = document.getElementById('startCatch');
  const reset = document.getElementById('resetCatch');
  const level = document.getElementById('difficulty');
  const scoreLabel = document.getElementById('catchScore');
  const timeLabel = document.getElementById('catchTime');
  const bestLabel = document.getElementById('catchBest');
  const message = document.getElementById('catchMessage');
  const hint = document.getElementById('arenaMessage');
  // Each difficulty defines the time between moves (ms) and the points per hit.
  const difficulties = {
    easy: { speed: 1400, points: 1 },
    medium: { speed: 900, points: 2 },
    hard: { speed: 500, points: 3 }
  };

  // Each round runs two timers, one for the countdown and one for movement.
  let score = 0;
  let seconds = 30;
  let running = false;
  let clock = null;
  let motion = null;

  /** Read the highest score for this player across all three difficulties. */
  function updateBest() {
    const user = currentUser();
    if (!user) return;
    const scores = getResults().filter(item =>
      item.email === user.email && item.game === 'Catch the Star'
    );
    bestLabel.textContent = scores.length ? Math.max(...scores.map(item => item.score)) : '—';
  }

  /** Choose a random position that keeps the entire star inside the arena. */
  function moveStar() {
    const maxX = arena.clientWidth - star.offsetWidth - 8;
    const maxY = arena.clientHeight - star.offsetHeight - 8;
    star.style.left = Math.max(0, Math.random() * maxX) + 'px';
    star.style.top = Math.max(0, Math.random() * maxY) + 'px';
  }

  /** Stop both timers. Resetting a round does not add a score to the history. */
  function stopGame(save) {
    if (!running) return;
    running = false;
    clearInterval(clock);
    clearInterval(motion);
    star.hidden = true;
    start.disabled = false;
    level.disabled = false;
    hint.textContent = save ? 'Round finished — play again!' : 'Choose a difficulty and press Start.';
    if (save) {
      if (!recordResult('Catch the Star', score, level.value)) return;
      message.textContent = 'Well played! Final score: ' + score + '.';
      updateBest();
    }
  }

  /** Begin a 30-second round and lock the difficulty until it ends. */
  function startGame() {
    if (!checkSession()) return;
    stopGame(false);
    score = 0;
    seconds = 30;
    running = true;
    scoreLabel.textContent = score;
    timeLabel.textContent = seconds;
    message.textContent = '';
    hint.textContent = 'Catch the star!';
    star.hidden = false;
    start.disabled = true;
    level.disabled = true;
    moveStar();
    const speed = difficulties[level.value].speed;
    motion = setInterval(moveStar, speed);
    clock = setInterval(countDown, 1000);
  }

  /** End the round when the countdown reaches zero. */
  function countDown() {
    seconds--;
    timeLabel.textContent = seconds;
    if (seconds <= 0) stopGame(true);
  }

  /** Score one hit and move the target immediately. */
  function catchStar() {
    if (!running) return;
    score += difficulties[level.value].points;
    scoreLabel.textContent = score;
    moveStar();
  }

  /** Restore the controls and counters without saving the current round. */
  function resetGame() {
    stopGame(false);
    score = 0;
    seconds = 30;
    scoreLabel.textContent = score;
    timeLabel.textContent = seconds;
    hint.textContent = 'Choose a difficulty and press Start.';
    message.textContent = 'Round reset.';
  }

  star.addEventListener('click', catchStar);
  start.addEventListener('click', startGame);
  reset.addEventListener('click', resetGame);
  star.hidden = true;
  updateBest();
}
