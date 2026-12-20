const recipeScreen = document.querySelector('#recipe');
const recipeBack = recipeScreen.querySelector('.back-link');
const recipeError = recipeScreen.querySelector('.form-error');
const recipeMessage = recipeScreen.querySelector('.recipe-message');
const recipeContent = recipeScreen.querySelector('.recipe-content');
const recipeStatus = recipeScreen.querySelector('.recipe-status');
const favouriteButton = recipeScreen.querySelector('#toggle-favourite');

let recipeToken = null;
let requestedRecipeId = null;
let recipeBackScreen = null;
let shownRecipe = null;

function setupRecipeDetail() {
    recipeBack.addEventListener('click', () => showScreen(recipeBackScreen));
    favouriteButton.addEventListener('click', toggleFavourite);
}

async function toggleFavourite() {
    const recipe = shownRecipe;
    favouriteButton.disabled = true;
    try {
        const { favourite } = await setFavourite(recipeToken, recipe.id, !recipe.favourite);
        recipe.favourite = favourite;
        if (recipe === shownRecipe) {
            showFavourite(favourite);
        }
    } catch (problem) {
        if (recipe === shownRecipe) {
            showRecipeStatus(problem.message, true);
        }
    } finally {
        favouriteButton.disabled = false;
    }
}

function openRecipe(token, recipeId) {
    if (shownScreen() !== 'recipe') {
        recipeBackScreen = shownScreen();
        recipeBack.textContent = `← ${screenTitle(recipeBackScreen)}`;
    }
    recipeToken = token;
    requestedRecipeId = recipeId;
    shownRecipe = null;
    recipeContent.hidden = true;
    recipeError.hidden = true;
    recipeMessage.hidden = false;
    showScreen('recipe');
    window.scrollTo(0, 0);
    loadRecipe(recipeId);
}

async function loadRecipe(recipeId) {
    try {
        const { recipe } = await getRecipe(recipeToken, recipeId);
        if (recipeId === requestedRecipeId) {
            renderRecipe(recipe);
        }
    } catch (problem) {
        if (recipeId === requestedRecipeId) {
            recipeMessage.hidden = true;
            recipeError.textContent = problem.message;
            recipeError.hidden = false;
        }
    }
}

function renderRecipe(recipe) {
    recipeScreen.querySelector('.recipe-hero-photo').replaceChildren(createRecipePhoto(recipe.photoUrl));
    recipeScreen.querySelector('.recipe-title').textContent = recipe.title;
    recipeScreen.querySelector('.recipe-facts').replaceChildren(
        ...recipe.tags.map((tag) => createFact('recipe-fact tag', tag)),
        createFact('recipe-fact', `${recipe.timeMin} min`),
        createFact('recipe-fact', `Serves ${recipe.serves}`),
    );

    const author = recipeScreen.querySelector('.recipe-author');
    author.textContent = recipe.author ? `By ${recipe.author.displayName}` : '';
    author.hidden = !recipe.author;

    recipeScreen.querySelector('.ingredient-list').replaceChildren(...recipe.ingredients.map(createIngredient));
    recipeScreen.querySelector('.step-list').replaceChildren(...recipe.steps.map((step) => createFact('', step)));

    shownRecipe = recipe;
    showFavourite(recipe.favourite);
    recipeStatus.hidden = true;
    recipeMessage.hidden = true;
    recipeContent.hidden = false;
}

function showFavourite(favourite) {
    favouriteButton.setAttribute('aria-pressed', String(favourite));
    favouriteButton.textContent = favourite ? 'Favourited' : 'Favourite';
}

function showRecipeStatus(text, isError = false) {
    recipeStatus.textContent = text;
    recipeStatus.classList.toggle('error', isError);
    recipeStatus.hidden = false;
}

function createFact(className, text) {
    const item = document.createElement('li');
    item.className = className;
    item.textContent = text;
    return item;
}

function createIngredient(ingredient) {
    const item = document.createElement('li');
    item.append(
        createText('ingredient-name', ingredient.name),
        createText('ingredient-amount', `${ingredient.quantity} ${ingredient.unit}`.trim()),
    );
    return item;
}
