const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const MEALS = ['breakfast', 'lunch', 'dinner'];

const planner = document.querySelector('#planner');
const weekRange = planner.querySelector('.week-range');
const plannerError = planner.querySelector('.form-error');
const plannerGrid = planner.querySelector('.planner-grid');
const plannedMeals = planner.querySelector('.planned-meals');
const distinctIngredients = planner.querySelector('.distinct-ingredients');

let plannerToken = null;
let shownWeekStart = null;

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
    weekRange.textContent = formatWeekRange(shownWeekStart);
    plannerError.hidden = true;
    try {
        renderPlan(await getPlan(plannerToken, toIsoDate(shownWeekStart)));
    } catch (problem) {
        clearPlan();
        plannerError.textContent = problem.message;
        plannerError.hidden = false;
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
            ...DAYS.map((day) => createSlot(recipesBySlot.get(slotKey(day, meal)))),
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

function createSlot(recipe) {
    const slot = document.createElement('button');
    slot.type = 'button';

    if (!recipe) {
        slot.className = 'slot empty';
        slot.textContent = '+ Add';
        return slot;
    }

    slot.className = 'slot filled';
    slot.append(createText('slot-title', recipe.title), createText('slot-time', `${recipe.timeMin} min`));
    return slot;
}

function clearPlan() {
    plannerGrid.replaceChildren();
    plannedMeals.textContent = '';
    distinctIngredients.textContent = '';
}
