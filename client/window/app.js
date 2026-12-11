const authScreen = document.querySelector('#auth');
let session = null;

function startApp({ openGithubLogin, cancelGithubLogin }) {
    setupLogin({ onLoggedIn: startSession, onCreateAccount: showRegister, openGithubLogin, cancelGithubLogin });
    setupRegister({ onRegistered: startSession, onBackToLogin: () => showLogin() });
    setupShell({ onLogout: handleLogout });
    restoreSession();
}

async function restoreSession() {
    const token = localStorage.getItem(config.sessionStorageKey);
    if (!token) {
        showLogin();
        return;
    }

    try {
        const { user } = await getCurrentUser(token);
        session = { token, user };
        showWelcomePlaceholder();
    } catch (problem) {
        if (problem.status === 401) {
            endSession();
        }
        showLogin(problem.message);
    }
}

function startSession(newSession) {
    session = newSession;
    localStorage.setItem(config.sessionStorageKey, session.token);
    showWelcomePlaceholder();
}

async function handleLogout() {
    const { token } = session;
    endSession();
    showLogin();
    await logout(token).catch(() => {});
}

function showWelcomePlaceholder() {
    showOnly(shell);
    showUserBadge(session.user);
    document.querySelector('#welcome h1').textContent = `Welcome, ${session.user.displayName}`;
}

function showLogin(message) {
    showOnly(loginForm);
    prepareLoginForm(message);
}

function showRegister() {
    showOnly(registerForm);
    prepareRegisterForm();
}

function showOnly(view) {
    authScreen.hidden = view === shell;
    loginForm.hidden = view !== loginForm;
    registerForm.hidden = view !== registerForm;
    shell.hidden = view !== shell;
}

function endSession() {
    session = null;
    localStorage.removeItem(config.sessionStorageKey);
}
