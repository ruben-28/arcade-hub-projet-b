/* Shared storage and session management for the five pages. */
const USERS_KEY = 'arcade_users';
const SESSION_KEY = 'arcade_session';
const RESULTS_KEY = 'arcade_results';
const SESSION_SECONDS = 3600;
const USE_COOKIE = location.protocol !== 'file:';

// Remember which session opened this page, even if another tab changes accounts.
let pageSessionId = null;

/** Read a JSON value, returning null when the key is empty or unreadable. */
function readStored(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    return null;
  }
}

/** Return the registered player profiles, including their failed login counters. */
function getUsers() {
  const users = readStored(USERS_KEY);
  return Array.isArray(users) ? users : [];
}

/** Write the complete player list after registration or a login attempt. */
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/** Read finished rounds in the order they were saved. */
function getResults() {
  const results = readStored(RESULTS_KEY);
  return Array.isArray(results) ? results : [];
}

/** Look for the exact identifier issued at login among the browser cookies. */
function hasLoginCookie(id) {
  const expected = 'arcade_login=' + id;
  return document.cookie.split(';').some(cookie => cookie.trim() === expected);
}

/** Remove both parts of the login without deleting the player's scores. */
function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  if (USE_COOKIE) {
    document.cookie = 'arcade_login=; Max-Age=0; Path=/; SameSite=Lax';
  }
}

/** Start a one-hour session. Return false when the browser refuses the cookie. */
function setSession(email) {
  const randomNumbers = crypto.getRandomValues(new Uint32Array(4));

  // The id links the cookie to this login. The expiration is in milliseconds.
  const session = {
    id: randomNumbers.join('-'),
    email: email,
    expires: Date.now() + SESSION_SECONDS * 1000
  };

  // Direct file previews cannot reliably set cookies. They still check expires.
  if (USE_COOKIE) {
    document.cookie = 'arcade_login=' + session.id +
      '; Max-Age=' + SESSION_SECONDS + '; Path=/; SameSite=Lax';
    if (!hasLoginCookie(session.id)) return false;
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return true;
}

/** Find the signed-in player, or return null if this page lost its session. */
function currentUser() {
  const session = readStored(SESSION_KEY);
  if (!session) return null;

  // A stale game must never write to a new player's account.
  if (pageSessionId && pageSessionId !== session.id) return null;

  if (!session.id || !Number.isFinite(session.expires) ||
      session.expires <= Date.now() || (USE_COOKIE && !hasLoginCookie(session.id))) {
    clearSession();
    return null;
  }

  return getUsers().find(user => user.email === session.email) || null;
}

/** Send an expired or signed-out page back to the sign-in form. */
function checkSession() {
  if (currentUser()) return true;
  location.replace('index.html?reason=expired');
  return false;
}

/** Protect a page on entry, on return from browser history and while it stays open. */
function requireLogin() {
  if (!checkSession()) return false;
  const session = readStored(SESSION_KEY);
  pageSessionId = session.id;
  setTimeout(checkSession, Math.max(0, session.expires - Date.now()));
  window.addEventListener('pageshow', checkSession);
  window.addEventListener('focus', checkSession);
  window.addEventListener('storage', checkSession);
  return true;
}

/** Sign out of this session without closing a newer session from another tab. */
function logout() {
  if (currentUser()) clearSession();
  location.replace('index.html');
}

/** Save a completed round only if the player who started it is still signed in. */
function recordResult(game, score, detail) {
  const user = currentUser();
  if (!user) {
    location.replace('index.html?reason=expired');
    return false;
  }

  // A result keeps the player's identity, score, game-specific detail and date.
  const results = getResults();
  results.push({
    email: user.email,
    name: user.name,
    game: game,
    score: score,
    detail: detail,
    date: new Date().toISOString()
  });
  localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
  return true;
}

/** Display a stored ISO date in the local time zone using day/month/year. */
function formatDate(date) {
  return new Date(date).toLocaleString('en-GB');
}
