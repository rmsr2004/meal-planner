const { sendError, sendJson } = require('../../http/response.js');
const { requireUser } = require('../auth/sessions.js');
const { getPlan } = require('./plans-service.js');

async function handleGetPlan(message, response, { weekStart }) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const plan = await getPlan(user.value._id, weekStart);
    if (!plan.success) {
        sendError(response, plan.error);
        return;
    }
    sendJson(response, 200, plan.value);
}

module.exports = { handleGetPlan };
