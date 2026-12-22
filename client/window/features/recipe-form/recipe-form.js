const recipeForm = document.querySelector('#recipe-form');
const recipeFormHeading = recipeForm.querySelector('h1');
const recipeFormLayout = recipeForm.querySelector('.recipe-form-layout');
const ingredientRows = recipeForm.querySelector('.ingredient-rows');
const stepRows = recipeForm.querySelector('.step-rows');
const saveRecipeButton = recipeForm.querySelector('#save-recipe');

let editedRecipe = null;

function setupRecipeForm({ onSaved, onClosed, onRecipesChanged }) {
    setupPhotoField({ onChosen: () => hideFormError(recipeForm), onRefused: showRecipeFormError });
    recipeForm.querySelector('#leave-recipe-form').addEventListener('click', onClosed);
    recipeForm.querySelector('#cancel-recipe').addEventListener('click', onClosed);
    recipeForm.querySelector('#add-ingredient').addEventListener('click', () => {
        const row = addIngredientRow();
        row.querySelector('.ingredient-name-input').focus();
    });
    recipeForm.querySelector('#add-step').addEventListener('click', () => {
        const row = addStepRow();
        row.querySelector('input').focus();
    });
    recipeForm.addEventListener('submit', (event) => {
        event.preventDefault();
        saveRecipe({ onSaved, onRecipesChanged });
    });
}

function openNewRecipeForm(token) {
    editedRecipe = { token, id: null };
    clearRecipeForm('New recipe');
    addIngredientRow();
    addStepRow();
    setRecipeFormReady(true);
    recipeForm.elements.title.focus();
}

async function openEditRecipeForm(token, recipeId) {
    const opened = { token, id: recipeId };
    editedRecipe = opened;
    clearRecipeForm('Edit recipe');
    setRecipeFormReady(false);
    try {
        const { recipe } = await getRecipe(token, recipeId);
        if (opened === editedRecipe) {
            fillRecipeForm(recipe);
            setRecipeFormReady(true);
            recipeForm.elements.title.focus();
        }
    } catch (problem) {
        if (opened === editedRecipe) {
            showRecipeFormError(problem.message);
        }
    }
}

function clearRecipeForm(heading) {
    recipeFormHeading.textContent = heading;
    recipeForm.reset();
    hideFormError(recipeForm);
    resetPhotoField(null);
    ingredientRows.replaceChildren();
    stepRows.replaceChildren();
}

function setRecipeFormReady(ready) {
    recipeFormLayout.hidden = !ready;
    saveRecipeButton.disabled = !ready;
}

function fillRecipeForm(recipe) {
    resetPhotoField(toReachablePhotoUrl(recipe.photoUrl));
    const { title, timeMin, serves } = recipeForm.elements;
    title.value = recipe.title;
    timeMin.value = recipe.timeMin;
    serves.value = recipe.serves;
    for (const tag of recipeForm.querySelectorAll('[name="tags"]')) {
        tag.checked = recipe.tags.includes(tag.value);
    }
    for (const ingredient of recipe.ingredients) {
        addIngredientRow(ingredient);
    }
    for (const step of recipe.steps) {
        addStepRow(step);
    }
}

function addIngredientRow(ingredient = { name: '', quantity: '', unit: '' }) {
    const name = createRowInput('ingredient-name-input', 'Ingredient', ingredient.name);
    const quantity = createRowInput('ingredient-quantity-input', 'Quantity', ingredient.quantity);
    quantity.type = 'number';
    quantity.min = '0';
    quantity.step = 'any';
    const unit = createRowInput('ingredient-unit-input', 'Unit', ingredient.unit);
    unit.setAttribute('list', 'ingredient-units');

    const row = document.createElement('li');
    row.className = 'ingredient-row';
    const removeButton = createRemoveButton(row);
    row.append(name, quantity, unit, removeButton);
    ingredientRows.append(row);
    return row;
}

function createRemoveButton(row) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondary remove-ingredient';
    button.textContent = '×';
    button.setAttribute('aria-label', 'Remove ingredient');
    button.addEventListener('click', () => row.remove());
    return button;
}

function addStepRow(text = '') {
    const step = createRowInput('step-input', 'Describe this step', text);
    const row = document.createElement('li');
    row.className = 'step-row';
    row.append(step);
    stepRows.append(row);
    return row;
}

function createRowInput(className, label, value) {
    const input = document.createElement('input');
    input.className = className;
    input.placeholder = label;
    input.setAttribute('aria-label', label);
    input.value = value;
    return input;
}

async function saveRecipe({ onSaved, onRecipesChanged }) {
    hideFormError(recipeForm);
    const problem = findRecipeFormProblem();
    if (problem) {
        showRecipeFormError(problem.message);
        problem.input.focus({ preventScroll: true });
        return;
    }

    const edited = editedRecipe;
    const fields = readRecipeForm();
    saveRecipeButton.disabled = true;
    try {
        const { recipe } = await sendRecipe(edited, fields);
        edited.id = recipe.id;
        onRecipesChanged();
        await sendPhoto(edited);
        onSaved();
    } catch (failure) {
        showRecipeFormError(failure.message);
    } finally {
        saveRecipeButton.disabled = false;
    }
}

function sendRecipe({ token, id }, fields) {
    return id ? updateRecipe(token, id, fields) : createRecipe(token, fields);
}

async function sendPhoto({ token, id }) {
    try {
        if (chosenPhoto) {
            await setRecipePhoto(token, id, chosenPhoto);
        } else if (savedPhotoRemoved) {
            await removeRecipePhoto(token, id);
        }
    } catch (problem) {
        throw createApiError(problem.status, `The recipe was saved, but its photo was not. ${problem.message}`);
    }
}

function findRecipeFormProblem() {
    const { title, timeMin, serves } = recipeForm.elements;
    if (!title.value.trim()) {
        return { message: 'Give the recipe a title.', input: title };
    }
    if (!isPositiveInteger(timeMin.value)) {
        return { message: 'Time must be a positive whole number of minutes.', input: timeMin };
    }
    if (!isPositiveInteger(serves.value)) {
        return { message: 'Serves must be a positive whole number.', input: serves };
    }
    return findIngredientProblem() ?? findStepProblem();
}

function isPositiveInteger(text) {
    const number = Number(text);
    return Number.isSafeInteger(number) && number > 0;
}

function findIngredientProblem() {
    const rows = filledRows(ingredientRows);
    if (rows.length === 0) {
        const input = ingredientRows.querySelector('input') ?? recipeForm.querySelector('#add-ingredient');
        return { message: 'Add at least one ingredient.', input };
    }

    for (const row of rows) {
        const name = row.querySelector('.ingredient-name-input');
        const quantity = row.querySelector('.ingredient-quantity-input');
        if (!name.value.trim()) {
            return { message: 'Every ingredient needs a name.', input: name };
        }
        if (!(Number(quantity.value) > 0)) {
            return { message: `Give ${name.value.trim()} a positive quantity.`, input: quantity };
        }
    }
    return null;
}

function findStepProblem() {
    const rows = filledRows(stepRows);
    const input = stepRows.querySelector('input');
    return rows.length === 0 ? { message: 'Add at least one step.', input } : null;
}

function showRecipeFormError(message) {
    showFormError(recipeForm, message);
    recipeForm.querySelector('.form-error').scrollIntoView({ block: 'center' });
}

function readRecipeForm() {
    const { title, timeMin, serves } = recipeForm.elements;
    const fields = new FormData(recipeForm);
    return {
        title: title.value.trim(),
        timeMin: Number(timeMin.value),
        serves: Number(serves.value),
        tags: fields.getAll('tags'),
        ingredients: filledRows(ingredientRows).map(readIngredient),
        steps: filledRows(stepRows).map((row) => row.querySelector('input').value.trim()),
    };
}

function readIngredient(row) {
    const quantity = row.querySelector('.ingredient-quantity-input').value;
    return {
        name: row.querySelector('.ingredient-name-input').value.trim(),
        quantity: Number(quantity),
        unit: row.querySelector('.ingredient-unit-input').value.trim(),
    };
}

function filledRows(list) {
    return [...list.children].filter((row) => {
        const inputs = [...row.querySelectorAll('input')];
        return inputs.some((input) => input.value.trim());
    });
}
