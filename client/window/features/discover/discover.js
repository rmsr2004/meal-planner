const SEARCH_DELAY_MS = 250;

const discover = document.querySelector('#discover');
const discoverSearch = discover.querySelector('.discover-search');
const discoverError = discover.querySelector('.form-error');
const discoverMessage = discover.querySelector('.discover-message');
const recipeGrid = discover.querySelector('.recipe-grid');

let discoverToken = null;
let discoverQuery = null;
let searchTimer = null;

function setupDiscover() {
    discoverSearch.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(loadRecipes, SEARCH_DELAY_MS);
    });
    discoverSearch.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            loadRecipes();
        }
    });
}

function openDiscover(token) {
    discoverToken = token;
    discoverSearch.value = '';
    recipeGrid.replaceChildren();
    showDiscoverMessage('Loading recipes…');
    loadRecipes();
}

async function loadRecipes() {
    clearTimeout(searchTimer);
    const query = { search: discoverSearch.value.trim() };
    discoverQuery = query;
    try {
        const { recipes } = await getRecipes(discoverToken, query);
        if (query === discoverQuery) {
            renderRecipes(recipes);
        }
    } catch (problem) {
        if (query === discoverQuery) {
            showDiscoverError(problem.message);
        }
    }
}

function renderRecipes(recipes) {
    discoverError.hidden = true;
    discoverMessage.hidden = true;
    recipeGrid.replaceChildren(...recipes.map(createRecipeCard));
}

function createRecipeCard(recipe) {
    const body = document.createElement('div');
    body.className = 'recipe-card-body';
    body.append(
        createText('recipe-card-title', recipe.title),
        createText('recipe-card-meta', `${recipe.timeMin} min · serves ${recipe.serves}`),
    );

    const card = document.createElement('article');
    card.className = 'recipe-card';
    card.append(createRecipePhoto(recipe.photoUrl), body);

    const item = document.createElement('li');
    item.append(card);
    return item;
}

function createRecipePhoto(photoUrl) {
    const photo = document.createElement('div');
    photo.className = 'recipe-photo';
    if (photoUrl) {
        const image = document.createElement('img');
        image.src = photoUrl;
        image.alt = '';
        image.addEventListener('error', () => image.remove());
        photo.append(image);
    }
    return photo;
}

function showDiscoverMessage(text) {
    discoverMessage.textContent = text;
    discoverMessage.hidden = false;
}

function showDiscoverError(message) {
    recipeGrid.replaceChildren();
    discoverMessage.hidden = true;
    discoverError.textContent = message;
    discoverError.hidden = false;
}
