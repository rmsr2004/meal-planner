const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');
const plansRepository = require('./plans-repository.js');
const recipesRepository = require('../recipes/recipes-repository.js');

const WEEK_START_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONDAY = 1;

async function getPlan(userId, weekStart) {
    if (!isWeekStart(weekStart)) {
        return failure(errors.INVALID_WEEK_START);
    }

    const plan = await plansRepository.findByUserAndWeek(userId, weekStart);
    return success(await toPublicPlan(weekStart, plan?.slots ?? []));
}

function isWeekStart(text) {
    if (!WEEK_START_PATTERN.test(text)) {
        return false;
    }
    const date = new Date(`${text}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text) && date.getUTCDay() === MONDAY;
}

async function toPublicPlan(weekStart, slots) {
    const recipes = await recipesRepository.findByIds(slots.map((slot) => slot.recipeId));
    const recipesById = new Map(recipes.map((recipe) => [recipe._id.toString(), recipe]));
    const plannedSlots = slots
        .map((slot) => ({ ...slot, recipe: recipesById.get(slot.recipeId.toString()) }))
        .filter((slot) => slot.recipe);

    return {
        weekStart,
        slots: plannedSlots.map(({ day, meal, recipe }) => ({ day, meal, recipe: toRecipeSummary(recipe) })),
        stats: {
            plannedMeals: plannedSlots.length,
            distinctIngredients: countDistinctIngredients(plannedSlots.map((slot) => slot.recipe)),
        },
    };
}

function toRecipeSummary(recipe) {
    return { id: recipe._id.toString(), title: recipe.title, timeMin: recipe.timeMin };
}

function countDistinctIngredients(recipes) {
    const names = recipes.flatMap((recipe) => recipe.ingredients.map((ingredient) => ingredient.name.trim().toLowerCase()));
    return new Set(names).size;
}

module.exports = { getPlan };
