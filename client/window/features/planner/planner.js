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
const slotMenu = planner.querySelector('.slot-menu');

let plannerToken = null;
let shownWeekStart = null;
let menuSlot = null;

function setupPlanner({ onGenerateShoppingList }) {
    planner.querySelector('#previous-week').addEventListener('click', () => moveWeek(-1));
    planner.querySelector('#next-week').addEventListener('click', () => moveWeek(1));
    planner.querySelector('#generate-shopping-list').addEventListener('click', onGenerateShoppingList);

    slotMenu.querySelector('#open-slot-recipe').addEventListener('click', openMenuSlot);
    slotMenu.querySelector('#replace-slot').addEventListener('click', replaceMenuSlot);
    slotMenu.querySelector('#remove-slot').addEventListener('click', removeMenuSlot);
    document.addEventListener('click', (event) => {
        if (!menuSlot?.button.contains(event.target)) {
            closeSlotMenu();
        }
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeSlotMenu();
        }
    });
}

function moveWeek(weeks) {
    shownWeekStart = addDays(shownWeekStart, weeks * DAYS.length);
    loadWeek();
}

function openMenuSlot() {
    const { recipe } = menuSlot;
    closeSlotMenu();
    openRecipe(plannerToken, recipe.id);
}

function replaceMenuSlot() {
    const slot = menuSlot;
    closeSlotMenu();
    chooseRecipeForSlot(slot, 'Replace');
}

function removeMenuSlot() {
    const { weekStart, day, meal } = menuSlot;
    closeSlotMenu();
    changePlan(() => clearSlot(plannerToken, weekStart, day, meal));
}

function closeSlotMenu() {
    if (!menuSlot) {
        return;
    }
    menuSlot.button.setAttribute('aria-expanded', 'false');
    slotMenu.hidden = true;
    menuSlot = null;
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

    plannerGrid.replaceChildren(
        document.createElement('span'),
        ...DAYS.map((day) => createText('day-label', capitalize(day))),
        ...MEALS.flatMap((meal) => [
            createText('meal-label', capitalize(meal)),
            ...DAYS.map((day) => createSlot({ weekStart: plan.weekStart, day, meal, recipe: recipesBySlot.get(slotKey(day, meal)) })),
        ]),
    );

    const { stats } = plan;
    plannedMeals.textContent = `${stats.plannedMeals} of ${DAYS.length * MEALS.length} meals planned`;
    distinctIngredients.textContent = `${stats.distinctIngredients} different ${stats.distinctIngredients === 1 ? 'ingredient' : 'ingredients'}`;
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

function createSlot({ weekStart, day, meal, recipe }) {
    const slot = document.createElement('button');
    slot.type = 'button';

    if (!recipe) {
        slot.className = 'slot empty';
        slot.textContent = '+ Add';
        slot.addEventListener('click', () => chooseRecipeForSlot({ weekStart, day, meal }, 'Add to'));
        return slot;
    }

    slot.className = 'slot filled';
    slot.setAttribute('aria-haspopup', 'menu');
    slot.setAttribute('aria-expanded', 'false');
    slot.append(createText('slot-title', recipe.title), createText('slot-time', `${recipe.timeMin} min`));
    slot.addEventListener('click', () => {
        if (menuSlot?.button === slot) {
            closeSlotMenu();
        } else {
            openSlotMenu({ button: slot, weekStart, day, meal, recipe });
        }
    });
    return slot;
}

async function chooseRecipeForSlot({ weekStart, day, meal }, action) {
    const recipe = await pickRecipe(plannerToken, `${action} ${DAY_NAMES[day]} ${meal}`);
    if (recipe) {
        changePlan(() => setSlot(plannerToken, weekStart, day, meal, recipe.id));
    }
}

function openSlotMenu(slot) {
    closeSlotMenu();
    menuSlot = slot;
    slot.button.setAttribute('aria-expanded', 'true');
    slotMenu.style.top = `${slot.button.offsetTop + slot.button.offsetHeight}px`;
    slotMenu.style.left = `${slot.button.offsetLeft}px`;
    slotMenu.style.width = `${slot.button.offsetWidth}px`;
    slotMenu.hidden = false;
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
