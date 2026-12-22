const { readJsonBody } = require('../../http/request.js');
const { sendError, sendJson } = require('../../http/response.js');
const { requireUser } = require('../auth/sessions.js');
const shoppingListService = require('./shopping-list-service.js');

async function handleGetShoppingList(message, response, { weekStart }) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const shoppingList = await shoppingListService.getShoppingList(user.value._id, weekStart);
    if (!shoppingList.success) {
        sendError(response, shoppingList.error);
        return;
    }
    sendJson(response, 200, shoppingList.value);
}

async function handleSetBought(message, response, item) {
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

    const shoppingList = await shoppingListService.setBought(user.value._id, item, body.value);
    if (!shoppingList.success) {
        sendError(response, shoppingList.error);
        return;
    }
    sendJson(response, 200, shoppingList.value);
}

module.exports = { handleGetShoppingList, handleSetBought };
