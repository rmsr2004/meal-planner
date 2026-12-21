const EMPTY_TAB_MESSAGES = {
    created: 'You have not created any recipes yet.',
    favourites: 'You have no favourite recipes yet.',
};

const myRecipesScreen = document.querySelector('#my-recipes');
const recipeTabs = myRecipesScreen.querySelectorAll('.recipe-tab');
const myRecipesError = myRecipesScreen.querySelector('.form-error');
const myRecipesMessage = myRecipesScreen.querySelector('.my-recipes-message');
const myRecipesList = myRecipesScreen.querySelector('.my-recipes-list');

let myRecipesQuery = null;
let recipesByTab = null;
let shownTab = 'created';
let openRecipeEditor = null;

function setupMyRecipes({ onNewRecipe, onEditRecipe, onRecipesChanged }) {
    openRecipeEditor = onEditRecipe;
    myRecipesScreen.querySelector('#new-own-recipe').addEventListener('click', onNewRecipe);
    for (const tab of recipeTabs) {
        tab.addEventListener('click', () => {
            selectRecipeTab(tab.dataset.tab);
            if (recipesByTab) {
                renderMyRecipes();
            }
        });
    }

    setupDeleteDialog({
        onDeleted: () => {
            loadMyRecipes({ token: myRecipesQuery.token });
            onRecipesChanged();
        },
    });
}

function openMyRecipes(token) {
    recipesByTab = null;
    selectRecipeTab('created');
    showTabCounts();
    showMyRecipesMessage('Loading recipes…');
    loadMyRecipes({ token });
}

function selectRecipeTab(name) {
    shownTab = name;
    for (const tab of recipeTabs) {
        tab.setAttribute('aria-pressed', String(tab.dataset.tab === name));
    }
}

async function loadMyRecipes(query) {
    myRecipesQuery = query;
    try {
        const [created, favourites] = await Promise.all([getOwnRecipes(query.token), getFavouriteRecipes(query.token)]);
        if (query === myRecipesQuery) {
            recipesByTab = { created: created.recipes, favourites: favourites.recipes };
            showTabCounts();
            renderMyRecipes();
        }
    } catch (problem) {
        if (query === myRecipesQuery) {
            showMyRecipesError(problem.message);
        }
    }
}

function showTabCounts() {
    for (const tab of recipeTabs) {
        const { tab: name, label } = tab.dataset;
        tab.textContent = recipesByTab ? `${label} · ${recipesByTab[name].length}` : label;
    }
}

function renderMyRecipes() {
    const recipes = recipesByTab[shownTab];
    if (recipes.length === 0) {
        showMyRecipesMessage(EMPTY_TAB_MESSAGES[shownTab]);
        return;
    }

    const rows = recipes.map(createMyRecipeRow);
    myRecipesList.replaceChildren(...rows);
    showOnlyInMyRecipes(myRecipesList);
}

function createMyRecipeRow(recipe) {
    const photo = createRecipePhoto(recipe.photoUrl);
    const title = createText('my-recipe-title', recipe.title);
    const details = [...recipe.tags, `${recipe.timeMin} min`].join(' · ');
    const meta = createText('my-recipe-meta', `${details} · `);
    meta.append(createServings(recipe.serves));
    const usageText = formatUsage(recipe.planCount);
    const usage = createText('my-recipe-usage', usageText);

    const summary = document.createElement('div');
    summary.className = 'my-recipe-summary';
    summary.append(title, meta);

    const row = document.createElement('li');
    row.className = 'my-recipe';
    row.append(photo, summary, usage);
    if (isOwnRecipe(recipe)) {
        const editButton = createEditButton(recipe);
        const deleteButton = createDeleteButton(recipe);
        row.append(editButton, deleteButton);
    }
    return row;
}

function formatUsage(planCount) {
    if (planCount === 0) {
        return 'Not planned';
    }
    return planCount === 1 ? 'In 1 plan' : `In ${planCount} plans`;
}

function isOwnRecipe(recipe) {
    return recipesByTab.created.some((ownRecipe) => ownRecipe.id === recipe.id);
}

function createEditButton(recipe) {
    const button = createRowButton('Edit', recipe);
    button.addEventListener('click', () => openRecipeEditor(recipe.id));
    return button;
}

function createDeleteButton(recipe) {
    const button = createRowButton('Delete', recipe);
    button.classList.add('destructive');
    button.addEventListener('click', () => openDeleteDialog(myRecipesQuery.token, recipe));
    return button;
}

function createRowButton(action, recipe) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondary';
    button.textContent = action;
    button.setAttribute('aria-label', `${action} ${recipe.title}`);
    return button;
}

function showMyRecipesMessage(text) {
    myRecipesMessage.textContent = text;
    showOnlyInMyRecipes(myRecipesMessage);
}

function showMyRecipesError(message) {
    myRecipesError.textContent = message;
    showOnlyInMyRecipes(myRecipesError);
}

function showOnlyInMyRecipes(view) {
    myRecipesError.hidden = view !== myRecipesError;
    myRecipesMessage.hidden = view !== myRecipesMessage;
    myRecipesList.hidden = view !== myRecipesList;
}
