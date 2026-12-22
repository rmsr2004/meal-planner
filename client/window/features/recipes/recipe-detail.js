const RECIPE_LINK_PREFIX = 'mealplanner://recipes/';

const recipeScreen = document.querySelector('#recipe');
const recipeBack = recipeScreen.querySelector('.back-link');
const recipeError = recipeScreen.querySelector('.form-error');
const recipeMessage = recipeScreen.querySelector('.recipe-message');
const recipeContent = recipeScreen.querySelector('.recipe-content');
const recipeStatus = recipeScreen.querySelector('.recipe-status');
const favouriteButton = recipeScreen.querySelector('#toggle-favourite');
const shareButton = recipeScreen.querySelector('#share-recipe');
const planDay = recipeScreen.querySelector('#plan-day');
const planMeal = recipeScreen.querySelector('#plan-meal');
const addToPlanButton = recipeScreen.querySelector('#add-to-plan');
const replaceMealDialog = recipeScreen.querySelector('#replace-meal');

let recipeToken = null;
let requestedRecipeId = null;
let recipeBackScreen = null;
let shownRecipe = null;
let notifyPlanChanged = null;

function setupRecipeDetail({ onBack, onPlanChanged }) {
    notifyPlanChanged = onPlanChanged;
    recipeBack.addEventListener('click', () => onBack(recipeBackScreen));
    planDay.value = DAYS[(new Date().getDay() + 6) % 7];
    addToPlanButton.addEventListener('click', addToPlan);
    favouriteButton.addEventListener('click', toggleFavourite);
    shareButton.addEventListener('click', shareRecipe);
}

async function addToPlan() {
    const recipe = shownRecipe;
    const day = planDay.value;
    const meal = planMeal.value;
    const weekStart = toIsoDate(shownWeekStart);
    const slotName = `${DAY_NAMES[day]} ${meal}, week of ${formatWeekRange(shownWeekStart)}`;

    addToPlanButton.disabled = true;
    recipeStatus.hidden = true;
    try {
        const plan = await getPlan(recipeToken, weekStart);
        const planned = plan.slots.find((slot) => slot.day === day && slot.meal === meal)?.recipe;
        if (planned?.id === recipe.id) {
            showRecipeStatus(`Already planned for ${slotName}.`);
            return;
        }
        if (planned && !await confirmReplace(`${DAY_NAMES[day]} ${meal} already has ${planned.title}. Replace it with ${recipe.title}?`)) {
            return;
        }

        const updatedPlan = await setSlot(recipeToken, weekStart, day, meal, recipe.id);
        if (updatedPlan.weekStart === toIsoDate(shownWeekStart)) {
            notifyPlanChanged(updatedPlan);
        }
        if (recipe === shownRecipe) {
            showRecipeStatus(`Added to ${slotName}.`);
        }
    } catch (problem) {
        if (recipe === shownRecipe) {
            showRecipeStatus(problem.message, true);
        }
    } finally {
        addToPlanButton.disabled = false;
    }
}

async function shareRecipe() {
    const recipe = shownRecipe;
    try {
        await navigator.clipboard.writeText(`${RECIPE_LINK_PREFIX}${recipe.id}`);
        if (recipe === shownRecipe) {
            showRecipeStatus('Link copied.');
        }
    } catch {
        if (recipe === shownRecipe) {
            showRecipeStatus('Could not copy the link. Try again.', true);
        }
    }
}

function confirmReplace(text) {
    replaceMealDialog.querySelector('.confirm-text').textContent = text;
    replaceMealDialog.returnValue = '';
    replaceMealDialog.showModal();
    return new Promise((resolve) => {
        replaceMealDialog.addEventListener('close', () => resolve(replaceMealDialog.returnValue === 'replace'), { once: true });
    });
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

function openRecipe(token, recipeId, previousScreen) {
    if (previousScreen !== 'recipe') {
        recipeBackScreen = previousScreen;
        recipeBack.textContent = `← ${screenTitle(recipeBackScreen)}`;
    }
    recipeToken = token;
    requestedRecipeId = recipeId;
    shownRecipe = null;
    recipeContent.hidden = true;
    recipeError.hidden = true;
    recipeMessage.hidden = false;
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
        createFact('recipe-fact', createServings(recipe.serves)),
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
    favouriteButton.title = favourite ? 'Remove from favourites' : 'Add to favourites';
}

function showRecipeStatus(text, isError = false) {
    recipeStatus.textContent = text;
    recipeStatus.classList.toggle('error', isError);
    recipeStatus.hidden = false;
}

function createFact(className, content) {
    const item = document.createElement('li');
    item.className = className;
    item.append(content);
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
