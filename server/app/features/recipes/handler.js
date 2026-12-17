const { sendError, sendJson } = require('../../http/response.js');
const { requireUser } = require('../auth/sessions.js');
const { listRecipes, getRecipe, listOwnRecipes } = require('./recipes-service.js');

async function handleListRecipes(message, response) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const { searchParams } = new URL(message.url, 'http://localhost');
    const recipes = await listRecipes({ search: searchParams.get('search') ?? '', tag: searchParams.get('tag') ?? '' });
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

    const recipe = await getRecipe(user.value._id, id);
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
    sendJson(response, 200, { recipes: await listOwnRecipes(user.value._id) });
}

module.exports = { handleListRecipes, handleGetRecipe, handleListOwnRecipes };
