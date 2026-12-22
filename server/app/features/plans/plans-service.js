const { ObjectId } = require('mongodb');
const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');
const { findPlannedSlots, distinctIngredientKeys } = require('./planned-recipes.js');
const plansRepository = require('./plans-repository.js');
const { isRecipeId } = require('../recipes/recipe-validation.js');
const recipesRepository = require('../recipes/recipes-repository.js');
const recipesService = require('../recipes/recipes-service.js');
const { forgetUnplannedIngredients } = require('../shopping-list/bought-ingredients.js');

const WEEK_START_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONDAY = 1;
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const MEALS = ['breakfast', 'lunch', 'dinner'];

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
    if (!isRecipeId(recipeId)) {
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

async function moveSlot(userId, weekStart, { from, to }) {
    const source = validateSlot({ ...from, weekStart });
    if (!source.success) {
        return source;
    }
    const target = validateSlot({ ...to, weekStart });
    if (!target.success) {
        return target;
    }

    const moved = await plansRepository.moveSlot(userId, weekStart, toDayAndMeal(source.value), toDayAndMeal(target.value));
    if (!moved) {
        return failure(errors.EMPTY_SLOT);
    }
    const plan = await loadChangedPlan(userId, weekStart);
    return success(plan);
}

function toDayAndMeal({ day, meal }) {
    return { day, meal };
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
    await forgetUnplannedIngredients(userId, weekStart, plannedSlots);
    return toPublicPlan(weekStart, plannedSlots);
}

async function loadPlan(userId, weekStart) {
    const plannedSlots = await findPlannedSlots(userId, weekStart);
    return toPublicPlan(weekStart, plannedSlots);
}

function toPublicPlan(weekStart, plannedSlots) {
    const plannedRecipes = plannedSlots.map((slot) => slot.recipe);
    const ingredientKeys = distinctIngredientKeys(plannedRecipes);
    return {
        weekStart,
        slots: plannedSlots.map(({ day, meal, recipe }) => ({ day, meal, recipe: recipesService.toRecipeSummary(recipe) })),
        stats: {
            plannedMeals: plannedSlots.length,
            distinctIngredients: ingredientKeys.length,
        },
    };
}

module.exports = { getPlan, setSlot, clearSlot, moveSlot, isWeekStart };
