const TOKEN_KEY = 'sessionToken';
const authScreen = document.querySelector('#auth');
const welcome = document.querySelector('#welcome');
let session = null;

function startApp() {
    setupLogin({ onLoggedIn: startSession, onCreateAccount: showRegister });
    setupRegister({ onRegistered: startSession, onBackToLogin: () => showLogin() });
    restoreSession();
}

async function restoreSession() {
    const token = localStorage.getItem(TOKEN_KEY);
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
    localStorage.setItem(TOKEN_KEY, session.token);
    showWelcomePlaceholder();
}

function showWelcomePlaceholder() {
    showOnly(welcome);
    welcome.querySelector('h1').textContent = `Welcome, ${session.user.displayName}`;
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
    authScreen.hidden = view === welcome;
    loginForm.hidden = view !== loginForm;
    registerForm.hidden = view !== registerForm;
    welcome.hidden = view !== welcome;
}

function endSession() {
    session = null;
    localStorage.removeItem(TOKEN_KEY);
}
