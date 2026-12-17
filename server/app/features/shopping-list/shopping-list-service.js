const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');
const { isWeekStart, findPlannedSlots, ingredientKey } = require('../plans/plans-service.js');

async function getShoppingList(userId, weekStart) {
    if (!isWeekStart(weekStart)) {
        return failure(errors.INVALID_WEEK_START);
    }

    const plannedSlots = await findPlannedSlots(userId, weekStart);
    const plannedRecipes = plannedSlots.map((slot) => slot.recipe);
    const items = sumIngredients(plannedRecipes);
    const recipes = countRecipes(plannedRecipes);
    return success({ weekStart, items, recipes });
}

function sumIngredients(recipes) {
    const items = new Map();
    for (const { name, quantity, unit } of recipes.flatMap((recipe) => recipe.ingredients)) {
        const key = `${ingredientKey(name)}/${unit}`;
        const item = items.get(key) ?? { name: name.trim(), quantity: 0, unit };
        items.set(key, { ...item, quantity: item.quantity + quantity });
    }
    return [...items.values()].sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

function countRecipes(recipes) {
    const counts = new Map();
    for (const recipe of recipes) {
        const id = recipe._id.toString();
        const timesPlanned = counts.get(id)?.timesPlanned ?? 0;
        counts.set(id, { id, title: recipe.title, timesPlanned: timesPlanned + 1 });
    }
    return [...counts.values()].sort((a, b) => a.title.localeCompare(b.title, 'en'));
}

module.exports = { getShoppingList };
