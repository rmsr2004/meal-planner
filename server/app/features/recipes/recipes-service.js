const config = require('../../../config.js');
const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');
const recipesRepository = require('./recipes-repository.js');

const ACCENTED_LETTERS = { a: 'àáâãäå', c: 'ç', e: 'èéêë', i: 'ìíîï', n: 'ñ', o: 'òóôõö', u: 'ùúûü', y: 'ýÿ' };

async function listRecipes({ search }) {
    const text = search.trim();
    if (text.length > config.searchMaxLength) {
        return failure(errors.SEARCH_TOO_LONG);
    }

    const recipes = await recipesRepository.findMatching(searchFilter(text));
    return success(recipes.map(toRecipeSummary));
}

async function listOwnRecipes(userId) {
    const recipes = await recipesRepository.findByAuthor(userId);
    return recipes.map(toRecipeSummary);
}

function searchFilter(text) {
    const words = removeAccents(text).toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
        return {};
    }

    return {
        $and: words.map((word) => {
            const pattern = { $regex: accentInsensitivePattern(word), $options: 'i' };
            return { $or: [{ title: pattern }, { 'ingredients.name': pattern }] };
        }),
    };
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

module.exports = { listRecipes, listOwnRecipes, toRecipeSummary };
