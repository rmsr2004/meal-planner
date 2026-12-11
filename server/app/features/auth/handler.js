const { readJsonBody } = require('../../http/request.js');
const { sendError, sendJson } = require('../../http/response.js');
const { registerUser, logIn } = require('./auth-service.js');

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

module.exports = { handleRegister, handleLogin };
