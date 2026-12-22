const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');
const { findPlannedSlots, ingredientKey } = require('../plans/planned-recipes.js');
const plansService = require('../plans/plans-service.js');
const { CATEGORIES, findCategory } = require('./ingredient-categories.js');
const shoppingListsRepository = require('./shopping-lists-repository.js');

async function getShoppingList(userId, weekStart) {
    if (!plansService.isWeekStart(weekStart)) {
        return failure(errors.INVALID_WEEK_START);
    }

    const shoppingList = await loadShoppingList(userId, weekStart);
    return success(shoppingList);
}

async function setBought(userId, { weekStart, ingredient }, { bought }) {
    if (!plansService.isWeekStart(weekStart)) {
        return failure(errors.INVALID_WEEK_START);
    }
    if (typeof bought !== 'boolean') {
        return failure(errors.INVALID_BOUGHT);
    }

    const key = ingredientKey(ingredient);
    const plannedRecipes = await findPlannedRecipes(userId, weekStart);
    if (!usesIngredient(plannedRecipes, key)) {
        return failure(errors.INGREDIENT_NOT_FOUND);
    }

    if (bought) {
        await shoppingListsRepository.addBought(userId, weekStart, key);
    } else {
        await shoppingListsRepository.removeBought(userId, weekStart, key);
    }
    const shoppingList = await loadShoppingList(userId, weekStart);
    return success(shoppingList);
}

function usesIngredient(recipes, key) {
    return recipes.some((recipe) => recipe.ingredients.some((ingredient) => ingredientKey(ingredient.name) === key));
}

async function loadShoppingList(userId, weekStart) {
    const plannedRecipes = await findPlannedRecipes(userId, weekStart);
    const saved = await shoppingListsRepository.findByUserAndWeek(userId, weekStart);
    const items = sumIngredients(plannedRecipes);
    const markedItems = markBought(items, saved?.bought ?? []);
    const categories = groupByCategory(markedItems);
    const recipes = countRecipes(plannedRecipes);
    return { weekStart, categories, recipes };
}

async function findPlannedRecipes(userId, weekStart) {
    const plannedSlots = await findPlannedSlots(userId, weekStart);
    return plannedSlots.map((slot) => slot.recipe);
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

function markBought(items, boughtKeys) {
    return items.map((item) => {
        const key = ingredientKey(item.name);
        return { ...item, bought: boughtKeys.includes(key) };
    });
}

function groupByCategory(items) {
    return CATEGORIES
        .map((name) => ({ name, items: items.filter((item) => findCategory(item.name) === name) }))
        .filter((category) => category.items.length > 0);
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

module.exports = { getShoppingList, setBought };
