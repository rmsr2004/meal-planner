const USERNAME_PATTERN = new RegExp(`^[a-zA-Z0-9._-]{${config.username.minLength},${config.username.maxLength}}$`);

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
            showFormError(registerForm, `Username must be ${config.username.minLength} to ${config.username.maxLength} letters, numbers, dots, dashes or underscores.`);
            registerForm.username.focus();
            return;
        }
        if (password.length < config.password.minLength) {
            showFormError(registerForm, `Password must be at least ${config.password.minLength} characters long.`);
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
