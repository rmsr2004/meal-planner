const SEARCH_DELAY_MS = 250;

const discover = document.querySelector('#discover');
const discoverSearch = discover.querySelector('.discover-search');
const tagFilters = discover.querySelectorAll('.tag-filter');
const discoverError = discover.querySelector('.form-error');
const discoverMessage = discover.querySelector('.discover-message');
const recipeGrid = discover.querySelector('.recipe-grid');

let discoverToken = null;
let discoverTag = '';
let discoverQuery = null;
let searchTimer = null;

function setupDiscover({ onNewRecipe }) {
    discover.querySelector('#new-recipe').addEventListener('click', onNewRecipe);
    discoverSearch.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(loadRecipes, SEARCH_DELAY_MS);
    });
    discoverSearch.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            loadRecipes();
        }
    });

    for (const filter of tagFilters) {
        filter.addEventListener('click', () => {
            if (filter.dataset.tag !== discoverTag) {
                selectTag(filter.dataset.tag);
                loadRecipes();
            }
        });
    }
}

function openDiscover(token) {
    discoverToken = token;
    discoverSearch.value = '';
    selectTag('');
    recipeGrid.replaceChildren();
    showDiscoverMessage('Loading recipes…');
    loadRecipes();
}

function selectTag(tag) {
    discoverTag = tag;
    for (const filter of tagFilters) {
        filter.setAttribute('aria-pressed', String(filter.dataset.tag === tag));
    }
}

async function loadRecipes() {
    clearTimeout(searchTimer);
    const query = { search: discoverSearch.value.trim(), tag: discoverTag };
    discoverQuery = query;
    try {
        const { recipes } = await getRecipes(discoverToken, query);
        if (query === discoverQuery) {
            renderRecipes(recipes, query);
        }
    } catch (problem) {
        if (query === discoverQuery) {
            showDiscoverError(problem.message);
        }
    }
}

function renderRecipes(recipes, query) {
    discoverError.hidden = true;
    recipeGrid.replaceChildren(...recipes.map(createRecipeCard));
    if (recipes.length > 0) {
        discoverMessage.hidden = true;
    } else {
        showDiscoverMessage(emptyMessage(query));
    }
}

function emptyMessage({ search, tag }) {
    if (search) {
        return tag ? `No ${tag} recipes match "${search}".` : `No recipes match "${search}".`;
    }
    return tag ? `There are no ${tag} recipes yet.` : 'There are no recipes yet.';
}

function createRecipeCard(recipe) {
    const meta = createText('recipe-card-meta', `${recipe.timeMin} min · `);
    meta.append(createServings(recipe.serves));

    const body = document.createElement('span');
    body.className = 'recipe-card-body';
    body.append(createText('recipe-card-title', recipe.title), meta);

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'recipe-card';
    card.append(createRecipePhoto(recipe.photoUrl), body);
    card.addEventListener('click', () => openRecipe(discoverToken, recipe.id));

    const item = document.createElement('li');
    item.append(card);
    return item;
}

function createRecipePhoto(photoUrl) {
    const photo = document.createElement('span');
    photo.className = 'recipe-photo';
    if (photoUrl) {
        const image = document.createElement('img');
        image.src = toReachablePhotoUrl(photoUrl);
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
