const { readJsonBody } = require('../../http/request.js');
const { sendError, sendJson } = require('../../http/response.js');
const { requireUser } = require('../auth/sessions.js');
const plansService = require('./plans-service.js');

async function handleGetPlan(message, response, { weekStart }) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const plan = await plansService.getPlan(user.value._id, weekStart);
    if (!plan.success) {
        sendError(response, plan.error);
        return;
    }
    sendJson(response, 200, plan.value);
}

async function handleSetSlot(message, response, slot) {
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

    const plan = await plansService.setSlot(user.value._id, slot, body.value);
    if (!plan.success) {
        sendError(response, plan.error);
        return;
    }
    sendJson(response, 200, plan.value);
}

async function handleClearSlot(message, response, slot) {
    const user = await requireUser(message);
    if (!user.success) {
        sendError(response, user.error);
        return;
    }

    const plan = await plansService.clearSlot(user.value._id, slot);
    if (!plan.success) {
        sendError(response, plan.error);
        return;
    }
    sendJson(response, 200, plan.value);
}

async function handleMoveSlot(message, response, { weekStart }) {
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

    const plan = await plansService.moveSlot(user.value._id, weekStart, body.value);
    if (!plan.success) {
        sendError(response, plan.error);
        return;
    }
    sendJson(response, 200, plan.value);
}

module.exports = { handleGetPlan, handleSetSlot, handleClearSlot, handleMoveSlot };
