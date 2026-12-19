const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');

const TAGS = ['Vegetarian', 'Quick', 'Soups', 'Fish', 'Desserts'];
const RECIPE_ID_PATTERN = /^[0-9a-f]{24}$/i;

function isRecipeId(value) {
    return typeof value === 'string' && RECIPE_ID_PATTERN.test(value);
}

function validateRecipe({ title, timeMin, serves, tags = [], ingredients, steps }) {
    if (!isFilledText(title)) {
        return failure(errors.INVALID_TITLE);
    }
    if (!isPositiveInteger(timeMin)) {
        return failure(errors.INVALID_TIME);
    }
    if (!isPositiveInteger(serves)) {
        return failure(errors.INVALID_SERVES);
    }
    if (!Array.isArray(tags) || !tags.every(isTag)) {
        return failure(errors.INVALID_TAG);
    }
    if (!isFilledList(ingredients) || !ingredients.every(isIngredient)) {
        return failure(errors.INVALID_INGREDIENTS);
    }
    if (!isFilledList(steps) || !steps.every(isFilledText)) {
        return failure(errors.INVALID_STEPS);
    }

    return success({
        title: title.trim(),
        timeMin,
        serves,
        tags: [...new Set(tags)],
        ingredients: ingredients.map(cleanIngredient),
        steps: steps.map((step) => step.trim()),
    });
}

function isPositiveInteger(value) {
    return Number.isSafeInteger(value) && value > 0;
}

function isTag(value) {
    return TAGS.includes(value);
}

function isFilledList(value) {
    return Array.isArray(value) && value.length > 0;
}

function isIngredient(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const { name, quantity, unit = '' } = value;
    return isFilledText(name) && Number.isFinite(quantity) && quantity > 0 && typeof unit === 'string';
}

function isFilledText(value) {
    return typeof value === 'string' && value.trim() !== '';
}

function cleanIngredient({ name, quantity, unit = '' }) {
    return { name: name.trim(), quantity, unit: unit.trim() };
}

module.exports = { TAGS, isRecipeId, validateRecipe };
