const authScreen = document.querySelector('#auth');
const welcome = document.querySelector('#welcome');
let session = null;

function startApp() {
    setupLogin({ onLoggedIn: startSession });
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

function showOnly(view) {
    authScreen.hidden = view !== loginForm;
    loginForm.hidden = view !== loginForm;
    welcome.hidden = view !== welcome;
}
