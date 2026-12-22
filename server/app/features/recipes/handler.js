const { readJsonBody, readPhotoBody } = require('../../http/request.js');
const { sendError, sendJson } = require('../../http/response.js');
const { requireUser } = require('../auth/sessions.js');
const recipesService = require('./recipes-service.js');

async function handleListRecipes(message, response) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const { searchParams } = new URL(message.url, 'http://localhost');
    const recipes = await recipesService.listRecipes({ search: searchParams.get('search') ?? '', tag: searchParams.get('tag') ?? '' });
    if (!recipes.success) {
        sendError(response, recipes.error);
        return;
    }
    sendJson(response, 200, { recipes: recipes.value });
}

async function handleGetRecipe(message, response, { id }) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const recipe = await recipesService.getRecipe(user.value._id, id);
    if (!recipe.success) {
        sendError(response, recipe.error);
        return;
    }
    sendJson(response, 200, { recipe: recipe.value });
}

async function handleListOwnRecipes(message, response) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const recipes = await recipesService.listOwnRecipes(user.value._id);
    if (!recipes.success) {
        sendError(response, recipes.error);
        return;
    }

    sendJson(response, 200, { recipes: recipes.value });
}

async function handleListFavouriteRecipes(message, response) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const recipes = await recipesService.listFavouriteRecipes(user.value._id);
    if (!recipes.success) {
        sendError(response, recipes.error);
        return;
    }
    sendJson(response, 200, { recipes: recipes.value });
}

async function handleCreateRecipe(message, response) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const body = await readJsonBody(message);
    if (!body.success) {
        sendError(response, body.error);
        return;
    }

    const recipe = await recipesService.createRecipe(user.value._id, body.value);
    if (!recipe.success) {
        sendError(response, recipe.error);
        return;
    }
    sendJson(response, 201, { recipe: recipe.value });
}

async function handleUpdateRecipe(message, response, { id }) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const body = await readJsonBody(message);
    if (!body.success) {
        sendError(response, body.error);
        return;
    }

    const recipe = await recipesService.updateRecipe(user.value._id, id, body.value);
    if (!recipe.success) {
        sendError(response, recipe.error);
        return;
    }
    sendJson(response, 200, { recipe: recipe.value });
}

async function handleSetRecipePhoto(message, response, { id }) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const photo = await readPhotoBody(message);
    if (!photo.success) {
        sendError(response, photo.error);
        return;
    }

    const recipe = await recipesService.setRecipePhoto(user.value._id, id, photo.value);
    if (!recipe.success) {
        sendError(response, recipe.error);
        return;
    }
    sendJson(response, 200, { recipe: recipe.value });
}

async function handleRemoveRecipePhoto(message, response, { id }) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const recipe = await recipesService.removeRecipePhoto(user.value._id, id);
    if (!recipe.success) {
        sendError(response, recipe.error);
        return;
    }
    sendJson(response, 200, { recipe: recipe.value });
}

async function handleDeleteRecipe(message, response, { id }) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const deletion = await recipesService.deleteRecipe(user.value._id, id);
    if (!deletion.success) {
        sendError(response, deletion.error);
        return;
    }
    response.writeHead(204).end();
}

module.exports = {
    handleListRecipes, handleListOwnRecipes, handleListFavouriteRecipes, handleGetRecipe, handleCreateRecipe, handleUpdateRecipe,
    handleSetRecipePhoto, handleRemoveRecipePhoto, handleDeleteRecipe,
};
