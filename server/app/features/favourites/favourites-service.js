const { ObjectId } = require('mongodb');
const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');
const favouritesRepository = require('./favourites-repository.js');
const { isRecipeId } = require('../recipes/recipe-validation.js');
const { findRecipe } = require('../recipes/recipes-service.js');

async function addFavourite(userId, recipeId) {
    const recipe = await findRecipe(recipeId);
    if (!recipe.success) {
        return recipe;
    }

    const { _id: id } = recipe.value;
    await favouritesRepository.add(userId, id);
    return success({ recipeId: id.toString(), favourite: true });
}

async function removeFavourite(userId, recipeId) {
    if (!isRecipeId(recipeId)) {
        return failure(errors.INVALID_RECIPE_ID);
    }

    const id = ObjectId.createFromHexString(recipeId);
    await favouritesRepository.remove(userId, id);
    return success({ recipeId: id.toString(), favourite: false });
}

module.exports = { addFavourite, removeFavourite };
