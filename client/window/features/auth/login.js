const loginForm = document.querySelector('#login-form');

function setupLogin({ onLoggedIn, onCreateAccount }) {
    loginForm.querySelector('#show-register').addEventListener('click', (event) => {
        event.preventDefault();
        onCreateAccount();
    });

    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        hideFormError(loginForm);

        const username = loginForm.username.value.trim();
        const password = loginForm.password.value;
        if (!username || !password) {
            showFormError(loginForm, 'Enter your username and password.');
            return;
        }

        const button = loginForm.querySelector('button[type="submit"]');
        button.disabled = true;
        try {
            onLoggedIn(await login(username, password));
        } catch (problem) {
            showFormError(loginForm, problem.message);
            loginForm.password.value = '';
            loginForm.password.focus();
        } finally {
            button.disabled = false;
        }
    });
}

function prepareLoginForm(message) {
    loginForm.reset();
    if (message) {
        showFormError(loginForm, message);
    } else {
        hideFormError(loginForm);
    }
    loginForm.username.focus();
}
