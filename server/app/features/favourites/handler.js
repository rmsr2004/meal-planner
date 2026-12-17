const { sendError, sendJson } = require('../../http/response.js');
const { requireUser } = require('../auth/sessions.js');
const { addFavourite, removeFavourite } = require('./favourites-service.js');

async function handleAddFavourite(message, response, { recipeId }) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const favourite = await addFavourite(user.value._id, recipeId);
    if (!favourite.success) {
        sendError(response, favourite.error);
        return;
    }
    sendJson(response, 200, favourite.value);
}

async function handleRemoveFavourite(message, response, { recipeId }) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const favourite = await removeFavourite(user.value._id, recipeId);
    if (!favourite.success) {
        sendError(response, favourite.error);
        return;
    }
    sendJson(response, 200, favourite.value);
}

module.exports = { handleAddFavourite, handleRemoveFavourite };
