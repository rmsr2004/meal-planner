const authScreen = document.querySelector('#auth');
const welcome = document.querySelector('#welcome');
let session = null;

function startApp() {
    setupLogin({ onLoggedIn: startSession, onCreateAccount: showRegister });
    setupRegister({ onRegistered: startSession, onBackToLogin: () => showLogin() });
    showLogin();
}

function startSession(newSession) {
    session = newSession;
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
