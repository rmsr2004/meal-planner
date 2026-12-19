const recipeForm = document.querySelector('#recipe-form');
const ingredientRows = recipeForm.querySelector('.ingredient-rows');
const stepRows = recipeForm.querySelector('.step-rows');
const saveRecipeButton = recipeForm.querySelector('#save-recipe');

let recipeFormToken = null;

function setupRecipeForm({ onSaved, onClosed }) {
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
        saveRecipe(onSaved);
    });
}

function prepareRecipeForm(token) {
    recipeFormToken = token;
    recipeForm.reset();
    hideFormError(recipeForm);
    ingredientRows.replaceChildren();
    stepRows.replaceChildren();
    addIngredientRow();
    addStepRow();
    recipeForm.elements.title.focus();
}

function addIngredientRow() {
    const name = createRowInput('ingredient-name-input', 'Ingredient');
    const quantity = createRowInput('ingredient-quantity-input', 'Quantity');
    quantity.type = 'number';
    quantity.min = '0';
    quantity.step = 'any';
    const unit = createRowInput('ingredient-unit-input', 'Unit');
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

function addStepRow() {
    const step = createRowInput('step-input', 'Describe this step');
    const row = document.createElement('li');
    row.className = 'step-row';
    row.append(step);
    stepRows.append(row);
    return row;
}

function createRowInput(className, label) {
    const input = document.createElement('input');
    input.className = className;
    input.placeholder = label;
    input.setAttribute('aria-label', label);
    return input;
}

async function saveRecipe(onSaved) {
    hideFormError(recipeForm);
    const problem = findRecipeFormProblem();
    if (problem) {
        showRecipeFormError(problem.message);
        problem.input.focus({ preventScroll: true });
        return;
    }

    const recipe = readRecipeForm();
    saveRecipeButton.disabled = true;
    try {
        await createRecipe(recipeFormToken, recipe);
        onSaved();
    } catch (failure) {
        showRecipeFormError(failure.message);
    } finally {
        saveRecipeButton.disabled = false;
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
