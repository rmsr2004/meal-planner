const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');
const favouritesRepository = require('./favourites-repository.js');
const recipesRepository = require('../recipes/recipes-repository.js');
const { parseRecipeId } = require('../recipes/recipes-service.js');

async function addFavourite(userId, recipeId) {
    const id = parseRecipeId(recipeId);
    const recipe = id && await recipesRepository.findById(id);
    if (!recipe) {
        return failure(errors.RECIPE_NOT_FOUND);
    }

    await favouritesRepository.add(userId, recipe._id);
    return success({ recipeId: recipe._id.toString(), favourite: true });
}

async function removeFavourite(userId, recipeId) {
    const id = parseRecipeId(recipeId);
    if (!id) {
        return failure(errors.RECIPE_NOT_FOUND);
    }

    await favouritesRepository.remove(userId, id);
    return success({ recipeId: id.toString(), favourite: false });
}

module.exports = { addFavourite, removeFavourite };
