/* Dashboard with personal totals and recent scores from this browser. */
if (requireLogin()) {
  const player = currentUser();
  const allResults = getResults().reverse();
  const myResults = allResults.filter(result => result.email === player.email);
  const filter = document.getElementById('historyFilter');

  showStatistics(player, myResults);
  showHistory();
  filter.addEventListener('change', showHistory);
  document.getElementById('logoutButton').addEventListener('click', logout);

  /** Display totals from every finished game played by the current user. */
  function showStatistics(user, results) {
    const points = results.reduce((sum, item) => sum + item.score, 0);
    document.getElementById('playerName').textContent = user.name;
    document.getElementById('gamesPlayed').textContent = results.length;
    document.getElementById('totalPoints').textContent = points;
    document.getElementById('lastActivity').textContent =
      results.length ? formatDate(results[0].date) : 'Not yet';
  }

  /** Filter by player before taking the latest 15 scores, newest first. */
  function showHistory() {
    const table = document.getElementById('historyBody');
    const results = filter.value === 'mine' ? myResults : allResults;
    table.textContent = '';

    if (results.length === 0) {
      const row = table.insertRow();
      const cell = row.insertCell();
      cell.colSpan = 5;
      cell.textContent = 'No games completed yet.';
      return;
    }

    for (const result of results.slice(0, 15)) {
      const row = table.insertRow();
      const values = [
        result.name, result.game, result.score, result.detail, formatDate(result.date)
      ];
      for (const value of values) {
        row.insertCell().textContent = value;
      }
    }
  }
}
