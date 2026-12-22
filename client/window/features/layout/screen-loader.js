const SCREEN_FILES = {
    'discover': {
        page: 'features/discover/discover.html',
        style: 'features/discover/discover.css',
        scripts: ['features/discover/discover.js'],
    },
    'recipe': {
        page: 'features/recipes/recipe-detail.html',
        style: 'features/recipes/recipe-detail.css',
        scripts: ['features/recipes/recipe-detail.js'],
    },
    'planner': {
        page: 'features/planner/planner.html',
        style: 'features/planner/planner.css',
        scripts: ['features/planner/recipe-picker.js', 'features/planner/meal-drag.js', 'features/planner/planner.js'],
    },
    'shopping-list': {
        page: 'features/shopping-list/shopping-list.html',
        style: 'features/shopping-list/shopping-list.css',
        scripts: ['features/shopping-list/shopping-list-api.js', 'features/shopping-list/shopping-list.js'],
    },
    'my-recipes': {
        page: 'features/my-recipes/my-recipes.html',
        style: 'features/my-recipes/my-recipes.css',
        scripts: ['features/my-recipes/delete-dialog.js', 'features/my-recipes/my-recipes.js'],
    },
    'recipe-form': {
        page: 'features/recipe-form/recipe-form.html',
        style: 'features/recipe-form/recipe-form.css',
        scripts: ['features/recipe-form/photo-field.js', 'features/recipe-form/recipe-form.js'],
    },
};

const loadedScreens = new Map();
const loadedFiles = new Map();
const screenContainer = document.querySelector('.content');

let notifyScreenLoaded = null;

function setupScreenLoader({ onScreenLoaded }) {
    notifyScreenLoaded = onScreenLoaded;
}

function loadScreen(name) {
    return loadOnce(loadedScreens, name, loadScreenFiles);
}

async function loadScreenFiles(name) {
    const { page, style, scripts } = SCREEN_FILES[name];
    await Promise.all([loadOnce(loadedFiles, style, addStyle), loadOnce(loadedFiles, page, addPage)]);
    await Promise.all(scripts.map((script) => loadOnce(loadedFiles, script, addScript)));
    notifyScreenLoaded(name);
}

function loadOnce(cache, key, load) {
    if (!cache.has(key)) {
        const loading = load(key);
        cache.set(key, loading);
        loading.catch(() => cache.delete(key));
    }
    return cache.get(key);
}

function addStyle(path) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = path;
    return addToHead(link);
}

async function addPage(path) {
    const response = await fetch(path);
    const html = await response.text();
    screenContainer.insertAdjacentHTML('beforeend', html);
}

function addScript(path) {
    const script = document.createElement('script');
    script.src = path;
    return addToHead(script);
}

function addToHead(element) {
    return new Promise((resolve, reject) => {
        element.addEventListener('load', resolve);
        element.addEventListener('error', () => {
            element.remove();
            reject(new Error('Could not load a file of the screen'));
        });
        document.head.append(element);
    });
}
