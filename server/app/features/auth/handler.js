const { readJsonBody } = require('../../http/request.js');
const { sendError, sendJson } = require('../../http/response.js');
const { registerUser, logIn, toPublicUser } = require('./auth-service.js');
const { requireUser } = require('./sessions.js');

async function handleRegister(message, response) {
    const body = await readJsonBody(message);
    if (!body.success) {
        sendError(response, body.error);
        return;
    }

    const result = await registerUser(body.value);
    if (!result.success) {
        sendError(response, result.error);
        return;
    }
    sendJson(response, 201, result.value);
}

async function handleLogin(message, response) {
    const body = await readJsonBody(message);
    if (!body.success) {
        sendError(response, body.error);
        return;
    }

    const result = await logIn(body.value);
    if (!result.success) {
        sendError(response, result.error);
        return;
    }
    sendJson(response, 200, result.value);
}

async function handleMe(message, response) {
    const result = await requireUser(message);
    if (!result.success) {
        sendError(response, result.error);
        return;
    }
    sendJson(response, 200, { user: toPublicUser(result.value) });
}

module.exports = { handleRegister, handleLogin, handleMe };
