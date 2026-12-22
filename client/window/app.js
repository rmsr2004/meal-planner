const authScreen = document.querySelector('#auth');
const START_SCREEN = 'discover';
let session = null;
let takeLinkedRecipe = null;

function startApp({ openGithubLogin, cancelGithubLogin, takeOpenedRecipe, onRecipeLinkOpened }) {
    takeLinkedRecipe = takeOpenedRecipe;
    onRecipeLinkOpened(() => {
        if (session) {
            openLinkedRecipe();
        }
    });

    setupApi({ onSessionExpired: handleSessionExpired });
    setupLogin({ onLoggedIn: startSession, onCreateAccount: showRegister, openGithubLogin, cancelGithubLogin });
    setupRegister({ onRegistered: startSession, onBackToLogin: () => showLogin() });
    setupShell({ onNavigate: handleNavigate, onLogout: handleLogout });
    setupDiscover({ onNewRecipe: showNewRecipe });
    setupRecipeDetail();
    setupPlanner({ onGenerateShoppingList: showShoppingList });
    setupRecipePicker();
    setupMyRecipes({ onNewRecipe: showNewRecipe, onEditRecipe: showEditRecipe, onRecipesChanged: refreshRecipeScreens });
    setupRecipeForm({ onSaved: handleRecipeSaved, onClosed: showMyRecipes, onRecipesChanged: refreshRecipeScreens });
    restoreSession();
}

function handleSessionExpired(token, message) {
    if (session?.token !== token) {
        return;
    }
    closeDialogs();
    endSession();
    showLogin(message);
}

function closeDialogs() {
    for (const dialog of document.querySelectorAll('dialog[open]')) {
        dialog.close();
    }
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
        showShell();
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
    showShell();
}

function showShoppingList() {
    showScreen('shopping-list');
    handleNavigate('shopping-list');
}

function showNewRecipe() {
    showScreen('recipe-form', 'my-recipes');
    openNewRecipeForm(session.token);
}

function showEditRecipe(recipeId) {
    showScreen('recipe-form', 'my-recipes');
    openEditRecipeForm(session.token, recipeId);
}

function handleRecipeSaved() {
    showMyRecipes();
    refreshRecipeScreens();
}

function showMyRecipes() {
    showScreen('my-recipes');
    handleNavigate('my-recipes');
}

function refreshRecipeScreens() {
    loadRecipes();
    loadWeek();
}

function handleNavigate(screen) {
    if (screen === 'shopping-list') {
        openShoppingList(session.token, shownWeekStart);
    }
    if (screen === 'my-recipes') {
        openMyRecipes(session.token);
    }
}

async function handleLogout() {
    const { token } = session;
    endSession();
    showLogin();
    await logout(token).catch(() => {});
}

function showShell() {
    showOnly(shell);
    showUserBadge(session.user);
    shownWeekStart = currentWeekStart();
    showScreen(START_SCREEN);
    openDiscover(session.token);
    openPlanner(session.token);
    openLinkedRecipe();
}

async function openLinkedRecipe() {
    const recipeId = await takeLinkedRecipe();
    if (recipeId && session) {
        openRecipe(session.token, recipeId);
    }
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
