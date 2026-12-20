const plansRepository = require('./plans-repository.js');
const recipesRepository = require('../recipes/recipes-repository.js');

async function findPlannedSlots(userId, weekStart) {
    const plan = await plansRepository.findByUserAndWeek(userId, weekStart);
    const slots = plan?.slots ?? [];
    const recipes = await recipesRepository.findByIds(slots.map((slot) => slot.recipeId));
    const recipesById = new Map(recipes.map((recipe) => [recipe._id.toString(), recipe]));
    return slots
        .map((slot) => ({ ...slot, recipe: recipesById.get(slot.recipeId.toString()) }))
        .filter((slot) => slot.recipe);
}

function distinctIngredientKeys(recipes) {
    const keys = recipes.flatMap((recipe) => recipe.ingredients.map((ingredient) => ingredientKey(ingredient.name)));
    return [...new Set(keys)];
}

function ingredientKey(name) {
    return name.trim().toLowerCase();
}

module.exports = { findPlannedSlots, distinctIngredientKeys, ingredientKey };
