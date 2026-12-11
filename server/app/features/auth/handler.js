const config = require('../../../config.js');
const { readJsonBody, readCookie } = require('../../http/request.js');
const { sendError, sendJson, sendRedirect, sendText } = require('../../http/response.js');
const { registerUser, logIn, toPublicUser } = require('./auth-service.js');
const { deleteSession, readToken, requireUser } = require('./sessions.js');
const {
    isValidAppPort, startGithubLogin, claimGithubLogin, completeGithubLogin, exchangeAppCode,
} = require('./github-service.js');

const GITHUB_STATE_COOKIE = 'githubState';
const APP_GITHUB_DONE_PATH = '/github-done';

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

async function handleLogout(message, response) {
    const token = readToken(message);
    if (token) {
        await deleteSession(token);
    }
    response.writeHead(204).end();
}

async function handleGithubStart(message, response) {
    const appPort = Number(new URL(message.url, 'http://localhost').searchParams.get('port'));
    const result = await startGithubLogin({ appPort });
    if (!result.success) {
        sendGithubOutcomeToApp(response, appPort, { error: result.error.message });
        return;
    }

    response.setHeader('Set-Cookie', githubStateCookie(result.value.state, config.github.loginLifetimeSeconds));
    sendRedirect(response, result.value.authorizeUrl);
}

async function handleGithubCallback(message, response) {
    const { searchParams } = new URL(message.url, 'http://localhost');
    response.setHeader('Set-Cookie', githubStateCookie('', 0));

    const claimed = await claimGithubLogin({
        state: searchParams.get('state'),
        expectedState: readCookie(message, GITHUB_STATE_COOKIE),
    });
    if (!claimed.success) {
        sendText(response, claimed.error.status, `${claimed.error.message} You can close this tab.`);
        return;
    }

    const { appPort } = claimed.value;
    const result = await completeGithubLogin(claimed.value, {
        code: searchParams.get('code'),
        error: searchParams.get('error'),
    });
    if (!result.success) {
        sendGithubOutcomeToApp(response, appPort, { error: result.error.message });
        return;
    }
    sendGithubOutcomeToApp(response, appPort, { code: result.value.appCode });
}

async function handleGithubExchange(message, response) {
    const body = await readJsonBody(message);
    if (!body.success) {
        sendError(response, body.error);
        return;
    }

    const result = await exchangeAppCode(body.value.code);
    if (!result.success) {
        sendError(response, result.error);
        return;
    }
    sendJson(response, 200, result.value);
}

function sendGithubOutcomeToApp(response, appPort, outcome) {
    if (!isValidAppPort(appPort)) {
        sendText(response, 400, `${outcome.error} You can close this tab.`);
        return;
    }
    sendRedirect(response, `http://127.0.0.1:${appPort}${APP_GITHUB_DONE_PATH}?${new URLSearchParams(outcome)}`);
}

function githubStateCookie(value, maxAgeSeconds) {
    return `${GITHUB_STATE_COOKIE}=${value}; Path=/auth/github; Max-Age=${maxAgeSeconds}; HttpOnly; SameSite=Lax`;
}

module.exports = {
    handleRegister, handleLogin, handleMe, handleLogout, handleGithubStart, handleGithubCallback, handleGithubExchange,
};
