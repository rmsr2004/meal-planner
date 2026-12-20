const { randomUUID } = require('node:crypto');
const { ObjectId } = require('mongodb');
const config = require('../../../config.js');
const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');
const { removeAccents } = require('../../shared/text.js');
const usersRepository = require('../auth/users-repository.js');
const favouritesRepository = require('../favourites/favourites-repository.js');
const { detectPhotoType } = require('../photos/photo-types.js');
const photosRepository = require('../photos/photos-repository.js');
const plansRepository = require('../plans/plans-repository.js');
const { forgetUnplannedIngredientsOf } = require('../shopping-list/bought-ingredients.js');
const { TAGS, isRecipeId, validateRecipe } = require('./recipe-validation.js');
const recipesRepository = require('./recipes-repository.js');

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
    const recipe = await findRecipe(recipeId);
    if (!recipe.success) {
        return recipe;
    }

    const { _id: id, authorId } = recipe.value;
    const author = await usersRepository.findById(authorId);
    const favourite = await favouritesRepository.isFavourite(userId, id);
    return success(toFullRecipe(recipe.value, author, favourite));
}

async function listOwnRecipes(userId) {
    const recipes = await recipesRepository.findByAuthor(userId);
    const summaries = await withPlanCounts(recipes);
    return success(summaries);
}

async function listFavouriteRecipes(userId) {
    const recipeIds = await favouritesRepository.findRecipeIds(userId);
    const recipes = await recipesRepository.findByIds(recipeIds);
    const sortedRecipes = recipes.sort((a, b) => a.title.localeCompare(b.title, 'en'));
    const summaries = await withPlanCounts(sortedRecipes);
    return success(summaries);
}

async function withPlanCounts(recipes) {
    const recipeIds = recipes.map((recipe) => recipe._id);
    const counts = await plansRepository.countByRecipe(recipeIds);
    const planCounts = new Map(counts.map(({ _id, planCount }) => [_id.toString(), planCount]));
    return recipes.map((recipe) => {
        const summary = toRecipeSummary(recipe);
        return { ...summary, planCount: planCounts.get(summary.id) ?? 0 };
    });
}

async function createRecipe(userId, fields) {
    const validRecipe = validateRecipe(fields);
    if (!validRecipe.success) {
        return validRecipe;
    }

    const recipe = await recipesRepository.insert({
        ...validRecipe.value,
        authorId: userId,
        photoUrl: null,
        createdAt: new Date(),
    });
    const publicRecipe = toPublicRecipe(recipe);
    return success(publicRecipe);
}

async function updateRecipe(userId, recipeId, fields) {
    const ownRecipe = await findOwnRecipe(userId, recipeId);
    if (!ownRecipe.success) {
        return ownRecipe;
    }
    const validRecipe = validateRecipe(fields);
    if (!validRecipe.success) {
        return validRecipe;
    }

    const { _id: id } = ownRecipe.value;
    const recipe = await recipesRepository.update(id, validRecipe.value);
    if (!recipe) {
        return failure(errors.RECIPE_NOT_FOUND);
    }
    const plans = await plansRepository.findByRecipe(id);
    await forgetUnplannedIngredientsOf(plans);
    const publicRecipe = toPublicRecipe(recipe);
    return success(publicRecipe);
}

async function setRecipePhoto(userId, recipeId, data) {
    const ownRecipe = await findOwnRecipe(userId, recipeId);
    if (!ownRecipe.success) {
        return ownRecipe;
    }
    const type = detectPhotoType(data);
    if (!type) {
        return failure(errors.INVALID_PHOTO);
    }

    const { _id: id } = ownRecipe.value;
    const photoId = randomUUID();
    await photosRepository.insert({ _id: photoId, recipeId: id, type, data });
    const recipe = await recipesRepository.update(id, { photoUrl: `/photos/${photoId}` });
    if (!recipe) {
        await photosRepository.removeByRecipe(id);
        return failure(errors.RECIPE_NOT_FOUND);
    }
    await photosRepository.removeByRecipeExcept(id, photoId);
    const publicRecipe = toPublicRecipe(recipe);
    return success(publicRecipe);
}

async function removeRecipePhoto(userId, recipeId) {
    const ownRecipe = await findOwnRecipe(userId, recipeId);
    if (!ownRecipe.success) {
        return ownRecipe;
    }

    const { _id: id } = ownRecipe.value;
    const recipe = await recipesRepository.update(id, { photoUrl: null });
    if (!recipe) {
        return failure(errors.RECIPE_NOT_FOUND);
    }
    await photosRepository.removeByRecipe(id);
    const publicRecipe = toPublicRecipe(recipe);
    return success(publicRecipe);
}

async function deleteRecipe(userId, recipeId) {
    const ownRecipe = await findOwnRecipe(userId, recipeId);
    if (!ownRecipe.success) {
        return ownRecipe;
    }

    const { _id: id } = ownRecipe.value;
    const plans = await plansRepository.findByRecipe(id);
    await recipesRepository.remove(id);
    await plansRepository.removeRecipe(id);
    await forgetUnplannedIngredientsOf(plans);
    await favouritesRepository.removeRecipe(id);
    await photosRepository.removeByRecipe(id);
    return success(null);
}

async function findOwnRecipe(userId, recipeId) {
    const recipe = await findRecipe(recipeId);
    if (recipe.success && !recipe.value.authorId.equals(userId)) {
        return failure(errors.NOT_RECIPE_AUTHOR);
    }
    return recipe;
}

async function findRecipe(recipeId) {
    if (!isRecipeId(recipeId)) {
        return failure(errors.RECIPE_NOT_FOUND);
    }

    const id = ObjectId.createFromHexString(recipeId);
    const recipe = await recipesRepository.findById(id);
    return recipe ? success(recipe) : failure(errors.RECIPE_NOT_FOUND);
}

function toFullRecipe(recipe, author, favourite) {
    return {
        ...toPublicRecipe(recipe),
        author: author ? { username: author.username, displayName: author.displayName } : null,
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

function toPublicRecipe(recipe) {
    return {
        ...toRecipeSummary(recipe),
        ingredients: recipe.ingredients,
        steps: recipe.steps,
    };
}

function toRecipeSummary(recipe) {
    return {
        id: recipe._id.toString(),
        title: recipe.title,
        timeMin: recipe.timeMin,
        serves: recipe.serves,
        tags: recipe.tags,
        photoUrl: recipe.photoUrl && `${config.publicUrl}${recipe.photoUrl}`,
    };
}

module.exports = {
    listRecipes, listOwnRecipes, listFavouriteRecipes, getRecipe, createRecipe, updateRecipe, setRecipePhoto, removeRecipePhoto,
    deleteRecipe, findRecipe, toRecipeSummary,
};
