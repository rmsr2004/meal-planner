const { sendError, sendJson } = require('../../http/response.js');
const { requireUser } = require('../auth/sessions.js');
const { listOwnRecipes } = require('./recipes-service.js');

async function handleListOwnRecipes(message, response) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }
    sendJson(response, 200, { recipes: await listOwnRecipes(user.value._id) });
}

module.exports = { handleListOwnRecipes };
