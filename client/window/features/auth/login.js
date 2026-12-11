const loginForm = document.querySelector('#login-form');
const githubButton = loginForm.querySelector('#github-login');
const githubWaiting = loginForm.querySelector('.github-waiting');

function setupLogin({ onLoggedIn, onCreateAccount, openGithubLogin, cancelGithubLogin }) {
    githubButton.addEventListener('click', () => continueWithGithub({ openGithubLogin, onLoggedIn }));
    githubWaiting.querySelector('#cancel-github').addEventListener('click', (event) => {
        event.preventDefault();
        cancelGithubLogin();
    });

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

async function continueWithGithub({ openGithubLogin, onLoggedIn }) {
    hideFormError(loginForm);
    setWaitingForGithub(true);
    try {
        const outcome = await openGithubLogin();
        if (outcome.code) {
            onLoggedIn(await exchangeGithubCode(outcome.code));
        } else if (outcome.error) {
            showFormError(loginForm, outcome.error);
        }
    } catch (problem) {
        showFormError(loginForm, problem.message);
    } finally {
        setWaitingForGithub(false);
    }
}

function setWaitingForGithub(waiting) {
    githubButton.disabled = waiting;
    githubButton.textContent = waiting ? 'Waiting for GitHub…' : 'Continue with GitHub';
    githubWaiting.hidden = !waiting;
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
