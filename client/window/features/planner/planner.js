const DAY_NAMES = {
    mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday',
};
const DAYS = Object.keys(DAY_NAMES);
const MEALS = ['breakfast', 'lunch', 'dinner'];

const planner = document.querySelector('#planner');
const weekRange = planner.querySelector('.week-range');
const plannerError = planner.querySelector('.form-error');
const plannerGrid = planner.querySelector('.planner-grid');
const plannedMeals = planner.querySelector('.planned-meals');
const distinctIngredients = planner.querySelector('.distinct-ingredients');

let plannerToken = null;
let shownWeekStart = null;

function setupPlanner({ onGenerateShoppingList }) {
    planner.querySelector('#previous-week').addEventListener('click', () => moveWeek(-1));
    planner.querySelector('#next-week').addEventListener('click', () => moveWeek(1));
    planner.querySelector('#generate-shopping-list').addEventListener('click', onGenerateShoppingList);
    setupMealDrag(plannerGrid, { onDropped: moveMeal });
}

function moveMeal(from, to) {
    const { weekStart } = plannerGrid.dataset;
    changePlan(() => moveSlot(plannerToken, weekStart, from, to));
}

function moveWeek(weeks) {
    shownWeekStart = addDays(shownWeekStart, weeks * DAYS.length);
    loadWeek();
}

async function changePlan(sendChange) {
    plannerError.hidden = true;
    try {
        const plan = await sendChange();
        if (plan.weekStart === toIsoDate(shownWeekStart)) {
            renderPlan(plan);
        }
    } catch (problem) {
        showPlannerError(problem.message);
    }
}

function openPlanner(token) {
    plannerToken = token;
    shownWeekStart = currentWeekStart();
    loadWeek();
}

function currentWeekStart() {
    const today = new Date();
    return addDays(today, -((today.getDay() + 6) % 7));
}

async function loadWeek() {
    const weekStart = shownWeekStart;
    weekRange.textContent = formatWeekRange(weekStart);
    plannerError.hidden = true;
    try {
        const plan = await getPlan(plannerToken, toIsoDate(weekStart));
        if (weekStart === shownWeekStart) {
            renderPlan(plan);
        }
    } catch (problem) {
        if (weekStart === shownWeekStart) {
            clearPlan();
            showPlannerError(problem.message);
        }
    }
}

function formatWeekRange(monday) {
    const sunday = addDays(monday, 6);
    const end = sunday.getMonth() === monday.getMonth() ? sunday.getDate() : formatDayAndMonth(sunday);
    return `${formatDayAndMonth(monday)} – ${end}`;
}

function formatDayAndMonth(date) {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function toIsoDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}

function renderPlan(plan) {
    const recipesBySlot = new Map(plan.slots.map((slot) => [slotKey(slot.day, slot.meal), slot.recipe]));
    const focusedSlot = plannerGrid.contains(document.activeElement) && document.activeElement.closest('.slot');

    plannerGrid.dataset.weekStart = plan.weekStart;
    plannerGrid.replaceChildren(
        document.createElement('span'),
        ...DAYS.map((day) => createText('day-label', capitalize(day))),
        ...MEALS.flatMap((meal) => [
            createText('meal-label', capitalize(meal)),
            ...DAYS.map((day) => createSlot({ weekStart: plan.weekStart, day, meal, recipe: recipesBySlot.get(slotKey(day, meal)) })),
        ]),
    );
    if (focusedSlot) {
        focusSlot(focusedSlot.dataset);
    }

    const { stats } = plan;
    plannedMeals.textContent = `${stats.plannedMeals} of ${DAYS.length * MEALS.length} meals planned`;
    distinctIngredients.textContent = `${stats.distinctIngredients} different ${stats.distinctIngredients === 1 ? 'ingredient' : 'ingredients'}`;
}

function focusSlot({ day, meal }) {
    const slot = plannerGrid.querySelector(`[data-day="${day}"][data-meal="${meal}"]`);
    const button = slot.matches('button') ? slot : slot.querySelector('button');
    button.focus();
}

function slotKey(day, meal) {
    return `${day}/${meal}`;
}

function createText(className, text) {
    const element = document.createElement('span');
    element.className = className;
    element.textContent = text;
    return element;
}

function capitalize(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
}

function createSlot(slot) {
    const element = slot.recipe ? createPlannedMeal(slot) : createEmptySlot(slot);
    element.dataset.day = slot.day;
    element.dataset.meal = slot.meal;
    return element;
}

function createEmptySlot(slot) {
    const addButton = document.createElement('button');
    addButton.type = 'button';
    addButton.className = 'slot empty';
    addButton.textContent = '+ Add';
    addButton.addEventListener('click', () => chooseRecipeForSlot(slot, 'Add to'));
    return addButton;
}

function createPlannedMeal({ weekStart, day, meal, recipe }) {
    const slotName = `${DAY_NAMES[day]} ${meal}`;

    const openButton = document.createElement('button');
    openButton.type = 'button';
    openButton.className = 'slot-title';
    openButton.textContent = recipe.title;
    openButton.addEventListener('click', () => openRecipe(plannerToken, recipe.id));

    const editButton = createSlotButton('edit', `Edit ${slotName}`);
    editButton.addEventListener('click', () => chooseRecipeForSlot({ weekStart, day, meal }, 'Replace'));
    const removeButton = createSlotButton('remove', `Remove ${slotName}`);
    removeButton.addEventListener('click', () => changePlan(() => clearSlot(plannerToken, weekStart, day, meal)));

    const actions = document.createElement('div');
    actions.className = 'slot-actions';
    actions.append(editButton, removeButton);

    const footer = document.createElement('div');
    footer.className = 'slot-footer';
    footer.append(createText('slot-time', `${recipe.timeMin} min`), actions);

    const plannedMeal = document.createElement('div');
    plannedMeal.className = 'slot filled';
    plannedMeal.draggable = true;
    plannedMeal.append(openButton, footer);
    return plannedMeal;
}

function createSlotButton(icon, label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'slot-button';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.append(createIcon(icon));
    return button;
}

async function chooseRecipeForSlot({ weekStart, day, meal }, action) {
    const recipe = await pickRecipe(plannerToken, `${action} ${DAY_NAMES[day]} ${meal}`);
    if (recipe) {
        changePlan(() => setSlot(plannerToken, weekStart, day, meal, recipe.id));
    }
}

function clearPlan() {
    plannerGrid.replaceChildren();
    plannedMeals.textContent = '';
    distinctIngredients.textContent = '';
}

function showPlannerError(message) {
    plannerError.textContent = message;
    plannerError.hidden = false;
}
