const discover = document.querySelector('#discover');
const discoverError = discover.querySelector('.form-error');
const discoverMessage = discover.querySelector('.discover-message');
const recipeGrid = discover.querySelector('.recipe-grid');

let discoverToken = null;

function openDiscover(token) {
    discoverToken = token;
    recipeGrid.replaceChildren();
    showDiscoverMessage('Loading recipes…');
    loadRecipes();
}

async function loadRecipes() {
    const token = discoverToken;
    try {
        const { recipes } = await getRecipes(token);
        if (token === discoverToken) {
            renderRecipes(recipes);
        }
    } catch (problem) {
        if (token === discoverToken) {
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
