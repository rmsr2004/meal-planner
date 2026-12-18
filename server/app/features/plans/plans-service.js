const { ObjectId } = require('mongodb');
const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');
const plansRepository = require('./plans-repository.js');
const recipesRepository = require('../recipes/recipes-repository.js');
const { toRecipeSummary } = require('../recipes/recipes-service.js');
const shoppingListsRepository = require('../shopping-list/shopping-lists-repository.js');

const WEEK_START_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONDAY = 1;
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const MEALS = ['breakfast', 'lunch', 'dinner'];
const RECIPE_ID_PATTERN = /^[0-9a-f]{24}$/i;

async function getPlan(userId, weekStart) {
    if (!isWeekStart(weekStart)) {
        return failure(errors.INVALID_WEEK_START);
    }
    return success(await loadPlan(userId, weekStart));
}

async function setSlot(userId, { weekStart, day, meal }, { recipeId }) {
    const slot = validateSlot({ weekStart, day, meal });
    if (!slot.success) {
        return slot;
    }
    if (typeof recipeId !== 'string' || !RECIPE_ID_PATTERN.test(recipeId)) {
        return failure(errors.INVALID_RECIPE_ID);
    }

    const recipe = await recipesRepository.findById(ObjectId.createFromHexString(recipeId));
    if (!recipe) {
        return failure(errors.RECIPE_NOT_FOUND);
    }

    await plansRepository.setSlot(userId, weekStart, { day, meal, recipeId: recipe._id });
    const plan = await loadChangedPlan(userId, weekStart);
    return success(plan);
}

async function clearSlot(userId, { weekStart, day, meal }) {
    const slot = validateSlot({ weekStart, day, meal });
    if (!slot.success) {
        return slot;
    }

    await plansRepository.clearSlot(userId, weekStart, { day, meal });
    const plan = await loadChangedPlan(userId, weekStart);
    return success(plan);
}

function validateSlot({ weekStart, day, meal }) {
    if (!isWeekStart(weekStart)) {
        return failure(errors.INVALID_WEEK_START);
    }
    if (!DAYS.includes(day)) {
        return failure(errors.INVALID_DAY);
    }
    if (!MEALS.includes(meal)) {
        return failure(errors.INVALID_MEAL);
    }
    return success({ weekStart, day, meal });
}

function isWeekStart(text) {
    if (!WEEK_START_PATTERN.test(text)) {
        return false;
    }
    const date = new Date(`${text}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text) && date.getUTCDay() === MONDAY;
}

async function loadChangedPlan(userId, weekStart) {
    const plannedSlots = await findPlannedSlots(userId, weekStart);
    const plannedRecipes = plannedSlots.map((slot) => slot.recipe);
    const ingredientKeys = distinctIngredientKeys(plannedRecipes);
    await shoppingListsRepository.removeBoughtExcept(userId, weekStart, ingredientKeys);
    return toPublicPlan(weekStart, plannedSlots);
}

async function loadPlan(userId, weekStart) {
    const plannedSlots = await findPlannedSlots(userId, weekStart);
    return toPublicPlan(weekStart, plannedSlots);
}

async function findPlannedSlots(userId, weekStart) {
    const plan = await plansRepository.findByUserAndWeek(userId, weekStart);
    const slots = plan?.slots ?? [];
    const recipes = await recipesRepository.findByIds(slots.map((slot) => slot.recipeId));
    const recipesById = new Map(recipes.map((recipe) => [recipe._id.toString(), recipe]));
    return slots
        .map((slot) => ({ ...slot, recipe: recipesById.get(slot.recipeId.toString()) }))
        .filter((slot) => slot.recipe);
}

function toPublicPlan(weekStart, plannedSlots) {
    const plannedRecipes = plannedSlots.map((slot) => slot.recipe);
    const ingredientKeys = distinctIngredientKeys(plannedRecipes);
    return {
        weekStart,
        slots: plannedSlots.map(({ day, meal, recipe }) => ({ day, meal, recipe: toRecipeSummary(recipe) })),
        stats: {
            plannedMeals: plannedSlots.length,
            distinctIngredients: ingredientKeys.length,
        },
    };
}

function distinctIngredientKeys(recipes) {
    const keys = recipes.flatMap((recipe) => recipe.ingredients.map((ingredient) => ingredientKey(ingredient.name)));
    return [...new Set(keys)];
}

function ingredientKey(name) {
    return name.trim().toLowerCase();
}

module.exports = { getPlan, setSlot, clearSlot, isWeekStart, findPlannedSlots, ingredientKey };
