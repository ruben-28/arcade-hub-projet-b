// Statistiques et historique du navigateur.
if (requireLogin()) { // Exige une connexion
  const player = currentUser(); // Identifie le joueur
  const allResults = getResults().reverse(); // Place les manches récentes en tête
  const myResults = allResults.filter(result => result.email === player.email); // Isole les manches du joueur
  const filter = document.getElementById('historyFilter'); // Sélecteur de joueurs

  showStatistics(player, myResults); // Affiche les statistiques personnelles
  showHistory(); // Remplit le tableau
  filter.addEventListener('change', showHistory); // Actualise au changement de filtre
  document.getElementById('logoutButton').addEventListener('click', logout); // Relie le bouton à la déconnexion

  /** Bilan de toutes les manches du joueur. */
  function showStatistics(user, results) { // Affiche les statistiques
    const points = results.reduce((sum, item) => sum + item.score, 0); // Additionne les scores
    document.getElementById('playerName').textContent = user.name; // Affiche le nom
    document.getElementById('gamesPlayed').textContent = results.length; // Compte les manches
    document.getElementById('totalPoints').textContent = points; // Affiche le total
    document.getElementById('lastActivity').textContent = // Prépare la dernière activité
      results.length ? formatDate(results[0].date) : 'Not yet'; // Date récente ou mention d’absence
  } // Fin de showStatistics

  /** Filtre avant de limiter à quinze résultats. */
  function showHistory() { // Affiche l’historique
    const table = document.getElementById('historyBody'); // Cible le corps du tableau
    const results = filter.value === 'mine' ? myResults : allResults; // Choisit entre scores personnels et globaux
    table.textContent = ''; // Vide les lignes précédentes

    if (results.length === 0) { // Aucun résultat ?
      const row = table.insertRow(); // Crée une ligne
      const cell = row.insertCell(); // Ajoute une cellule
      cell.colSpan = 5; // Couvre les cinq colonnes
      cell.textContent = 'No games completed yet.'; // Signale l’historique vide
      return; // Termine l’affichage
    } // Fin du bloc

    for (const result of results.slice(0, 15)) { // Parcourt les quinze dernières manches
      const row = table.insertRow(); // Ajoute une ligne
      const values = [ // Prépare les cellules
        result.name, result.game, result.score, result.detail, formatDate(result.date) // Respecte l’ordre des colonnes
      ]; // Fin des valeurs
      for (const value of values) { // Parcourt les valeurs
        row.insertCell().textContent = value; // Insère le texte dans une cellule
      } // Fin de la boucle
    } // Fin de la boucle
  } // Fin de showHistory
} // Fin du bloc
