const { ObjectId } = require('mongodb');
const config = require('../../../config.js');
const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');
const recipesRepository = require('./recipes-repository.js');
const usersRepository = require('../auth/users-repository.js');
const favouritesRepository = require('../favourites/favourites-repository.js');

const TAGS = ['Vegetarian', 'Quick', 'Soups', 'Fish', 'Desserts'];
const RECIPE_ID_PATTERN = /^[0-9a-f]{24}$/i;
const ACCENTED_LETTERS = { a: 'àáâãäå', c: 'ç', e: 'èéêë', i: 'ìíîï', n: 'ñ', o: 'òóôõö', u: 'ùúûü', y: 'ýÿ' };

async function listRecipes({ search, tag }) {
    const text = search.trim();
    if (text.length > config.searchMaxLength) {
        return failure(errors.SEARCH_TOO_LONG);
    }
    if (tag && !TAGS.includes(tag)) {
        return failure(errors.INVALID_TAG);
    }

    const recipes = await recipesRepository.findMatching(recipeFilter({ text, tag }));
    return success(recipes.map(toRecipeSummary));
}

async function getRecipe(userId, recipeId) {
    const id = parseRecipeId(recipeId);
    const recipe = id && await recipesRepository.findById(id);
    if (!recipe) {
        return failure(errors.RECIPE_NOT_FOUND);
    }

    const author = await usersRepository.findById(recipe.authorId);
    const favourite = await favouritesRepository.isFavourite(userId, recipe._id);
    return success(toFullRecipe(recipe, author, favourite));
}

async function listOwnRecipes(userId) {
    const recipes = await recipesRepository.findByAuthor(userId);
    return recipes.map(toRecipeSummary);
}

function parseRecipeId(text) {
    return RECIPE_ID_PATTERN.test(text) ? ObjectId.createFromHexString(text) : null;
}

function toFullRecipe(recipe, author, favourite) {
    return {
        ...toRecipeSummary(recipe),
        author: author ? { username: author.username, displayName: author.displayName } : null,
        ingredients: recipe.ingredients.map(({ name, quantity, unit }) => ({ name, quantity, unit })),
        steps: recipe.steps,
        favourite,
    };
}

function recipeFilter({ text, tag }) {
    const conditions = searchWords(text).map((word) => {
        const pattern = { $regex: accentInsensitivePattern(word), $options: 'i' };
        return { $or: [{ title: pattern }, { 'ingredients.name': pattern }] };
    });
    if (tag) {
        conditions.push({ tags: tag });
    }
    return conditions.length > 0 ? { $and: conditions } : {};
}

function searchWords(text) {
    return removeAccents(text).toLowerCase().split(/\s+/).filter(Boolean);
}

function removeAccents(text) {
    return text.normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function accentInsensitivePattern(word) {
    return [...word]
        .map((letter) => {
            const accented = ACCENTED_LETTERS[letter];
            return accented ? `[${letter}${accented}${accented.toUpperCase()}]` : escapeRegExp(letter);
        })
        .join('');
}

function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toRecipeSummary(recipe) {
    return {
        id: recipe._id.toString(),
        title: recipe.title,
        timeMin: recipe.timeMin,
        serves: recipe.serves,
        tags: recipe.tags,
        photoUrl: recipe.photoUrl,
    };
}

module.exports = { listRecipes, getRecipe, listOwnRecipes, parseRecipeId, toRecipeSummary };
