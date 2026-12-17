const { sendError, sendJson } = require('../../http/response.js');
const { requireUser } = require('../auth/sessions.js');
const { getShoppingList } = require('./shopping-list-service.js');

async function handleGetShoppingList(message, response, { weekStart }) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const shoppingList = await getShoppingList(user.value._id, weekStart);
    if (!shoppingList.success) {
        sendError(response, shoppingList.error);
        return;
    }
    sendJson(response, 200, shoppingList.value);
}

module.exports = { handleGetShoppingList };
