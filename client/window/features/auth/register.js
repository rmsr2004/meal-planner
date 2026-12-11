const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,20}$/;
const MIN_PASSWORD_LENGTH = 8;

const registerForm = document.querySelector('#register-form');

function setupRegister({ onRegistered, onBackToLogin }) {
    registerForm.querySelector('#show-login').addEventListener('click', (event) => {
        event.preventDefault();
        onBackToLogin();
    });

    registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        hideFormError(registerForm);

        const username = registerForm.username.value.trim();
        const password = registerForm.password.value;
        if (!USERNAME_PATTERN.test(username)) {
            showFormError(registerForm, 'Username must be 3 to 20 letters, numbers, dots, dashes or underscores.');
            registerForm.username.focus();
            return;
        }
        if (password.length < MIN_PASSWORD_LENGTH) {
            showFormError(registerForm, `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
            registerForm.password.focus();
            return;
        }
        if (password !== registerForm.confirmation.value) {
            showFormError(registerForm, 'The passwords do not match.');
            registerForm.confirmation.focus();
            return;
        }

        const button = registerForm.querySelector('button[type="submit"]');
        button.disabled = true;
        try {
            onRegistered(await register(username, password));
        } catch (problem) {
            showFormError(registerForm, problem.message);
        } finally {
            button.disabled = false;
        }
    });
}

function prepareRegisterForm() {
    registerForm.reset();
    hideFormError(registerForm);
    registerForm.username.focus();
}
