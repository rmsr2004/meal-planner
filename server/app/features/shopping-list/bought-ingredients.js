const { findPlannedSlots, distinctIngredientKeys } = require('../plans/planned-recipes.js');
const shoppingListsRepository = require('./shopping-lists-repository.js');

async function forgetUnplannedIngredientsOf(plans) {
    for (const { userId, weekStart } of plans) {
        const plannedSlots = await findPlannedSlots(userId, weekStart);
        await forgetUnplannedIngredients(userId, weekStart, plannedSlots);
    }
}

async function forgetUnplannedIngredients(userId, weekStart, plannedSlots) {
    const plannedRecipes = plannedSlots.map((slot) => slot.recipe);
    const ingredientKeys = distinctIngredientKeys(plannedRecipes);
    await shoppingListsRepository.removeBoughtExcept(userId, weekStart, ingredientKeys);
}

module.exports = { forgetUnplannedIngredientsOf, forgetUnplannedIngredients };
