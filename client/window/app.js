const authScreen = document.querySelector('#auth');
const START_SCREEN = 'discover';
const SCREEN_SETUPS = {
    'discover': () => setupDiscover({ onNewRecipe: showNewRecipe, onOpenRecipe: showRecipe }),
    'recipe': () => setupRecipeDetail({ onBack: returnToScreen, onPlanChanged: refreshPlan }),
    'planner': () => {
        setupPlanner({ onGenerateShoppingList: showShoppingList, onOpenRecipe: showRecipe });
        setupRecipePicker();
    },
    'my-recipes': () => setupMyRecipes({ onNewRecipe: showNewRecipe, onEditRecipe: showEditRecipe, onRecipesChanged: refreshRecipeScreens }),
    'recipe-form': () => setupRecipeForm({ onSaved: handleRecipeSaved, onClosed: showMyRecipes, onRecipesChanged: refreshRecipeScreens }),
};

const openedScreens = new Set();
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
    setupScreenLoader({ onScreenLoaded: (name) => SCREEN_SETUPS[name]?.() });
    ignoreDroppedFiles();
    restoreSession();
}

function ignoreDroppedFiles() {
    for (const eventName of ['dragover', 'drop']) {
        document.addEventListener(eventName, (event) => event.preventDefault());
    }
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

function showNewRecipe() {
    goToScreen('recipe-form', () => openNewRecipeForm(session.token), 'my-recipes');
}

function showEditRecipe(recipeId) {
    goToScreen('recipe-form', () => openEditRecipeForm(session.token, recipeId), 'my-recipes');
}

function handleRecipeSaved() {
    showMyRecipes();
    refreshRecipeScreens();
}

function refreshRecipeScreens() {
    if (openedScreens.has('discover')) {
        loadRecipes();
    }
    if (openedScreens.has('planner')) {
        loadWeek();
    }
}

function refreshPlan(plan) {
    if (openedScreens.has('planner')) {
        renderPlan(plan);
    }
}

function handleNavigate(name) {
    if (name === 'shopping-list') {
        showShoppingList();
    } else if (name === 'my-recipes') {
        showMyRecipes();
    } else {
        returnToScreen(name);
    }
}

function showShoppingList() {
    goToScreen('shopping-list', () => openScreen('shopping-list'));
}

function showMyRecipes() {
    goToScreen('my-recipes', () => openScreen('my-recipes'));
}

async function handleLogout() {
    const { token } = session;
    endSession();
    showLogin();
    await logout(token).catch(() => {});
}

async function showShell() {
    showOnly(shell);
    showUserBadge(session.user);
    shownWeekStart = currentWeekStart();
    await returnToScreen(START_SCREEN);
    openLinkedRecipe();
}

function returnToScreen(name) {
    return goToScreen(name, () => {
        if (!openedScreens.has(name)) {
            openScreen(name);
        }
    });
}

function openScreen(name) {
    openedScreens.add(name);
    if (name === 'discover') {
        openDiscover(session.token);
    }
    if (name === 'planner') {
        openPlanner(session.token);
    }
    if (name === 'shopping-list') {
        openShoppingList(session.token, shownWeekStart);
    }
    if (name === 'my-recipes') {
        openMyRecipes(session.token);
    }
}

async function openLinkedRecipe() {
    const recipeId = await takeLinkedRecipe();
    if (recipeId && session) {
        showRecipe(recipeId);
    }
}

function showRecipe(recipeId) {
    const previousScreen = shownScreen() ?? START_SCREEN;
    goToScreen('recipe', () => openRecipe(session.token, recipeId, previousScreen));
}

async function goToScreen(name, open, navName) {
    const currentSession = session;
    const shown = await showScreen(name, navName);
    if (shown && session === currentSession) {
        open();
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
    openedScreens.clear();
    localStorage.removeItem(config.sessionStorageKey);
}
