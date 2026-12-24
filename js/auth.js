/* Registration and sign-in share the session helpers in common.js. */
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const MAX_ATTEMPTS = 3;
const LOCK_TIME = 2 * 60 * 1000;

if (currentUser()) {
  location.replace('dashboard.html');
} else if (registerForm) {
  registerForm.addEventListener('submit', registerPlayer);
} else if (loginForm) {
  loginForm.addEventListener('submit', signIn);
  if (new URLSearchParams(location.search).get('reason') === 'expired') {
    document.getElementById('loginMessage').textContent =
      'Your session ended. Sign in again to play. Unfinished games were not saved.';
  }
}

/** Create a player, check both password fields and reject duplicate emails. */
function registerPlayer(event) {
  event.preventDefault();
  const firstName = document.getElementById('firstName').value.trim();
  const lastName = document.getElementById('lastName').value.trim();
  const email = document.getElementById('registerEmail').value.trim().toLowerCase();
  const password = document.getElementById('registerPassword').value;
  const confirm = document.getElementById('confirmPassword').value;
  const message = document.getElementById('registerMessage');
  const users = getUsers();

  if (!firstName || !lastName) {
    message.textContent = 'Enter both your first and last names.';
  } else if (password.trim().length < 6) {
    message.textContent = 'Use at least 6 characters without counting outer spaces.';
  } else if (password !== confirm) {
    message.textContent = 'Passwords do not match.';
  } else if (users.some(user => user.email === email)) {
    message.textContent = 'Email already registered.';
  } else {
    // Email identifies the account. lockedUntil is the time the lock ends in ms.
    // Use a fictional password only. This local classroom demo stores it as text.
    const user = {
      name: firstName + ' ' + lastName,
      email: email,
      password: password,
      attempts: 0,
      lockedUntil: 0,
      registered: new Date().toISOString(),
      lastLogin: null
    };
    users.push(user);
    saveUsers(users);
    openDashboard(user, users, message);
  }
}

/** Start the session and update the player's last successful login. */
function openDashboard(user, users, message) {
  if (!setSession(user.email)) {
    message.textContent = 'Account saved. Allow cookies and use the sign-in page.';
    return;
  }
  user.attempts = 0;
  user.lockedUntil = 0;
  user.lastLogin = new Date().toISOString();
  saveUsers(users);
  location.replace('dashboard.html');
}

/** Count unsuccessful attempts per player and lock the account for two minutes. */
function signIn(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  const message = document.getElementById('loginMessage');
  const users = getUsers();
  const user = users.find(item => item.email === email);

  if (!user) {
    message.textContent = 'Incorrect email or password.';
    return;
  }

  if (user.lockedUntil > Date.now()) {
    const seconds = Math.ceil((user.lockedUntil - Date.now()) / 1000);
    message.textContent = 'Account locked. Try again in ' + seconds + ' seconds.';
    return;
  }

  if (user.password !== password) {
    user.attempts++;
    if (user.attempts >= MAX_ATTEMPTS) {
      user.lockedUntil = Date.now() + LOCK_TIME;
      user.attempts = 0;
      message.textContent = 'Too many attempts. Account locked for 2 minutes.';
    } else {
      const remaining = MAX_ATTEMPTS - user.attempts;
      message.textContent = 'Incorrect password. Attempts left: ' + remaining + '.';
    }
    saveUsers(users);
    return;
  }

  openDashboard(user, users, message);
}
