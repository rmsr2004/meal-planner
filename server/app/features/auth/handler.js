const createHttpError = require('../../http/errors.js');
const { readJsonBody } = require('../../http/request.js');
const { sendJson } = require('../../http/response.js');
const { verifyPassword } = require('./passwords.js');
const usersRepository = require('./users-repository.js');
const { createSession } = require('./sessions.js');

async function handleLogin(message, response) {
    const { username, password } = await readJsonBody(message);
    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
        throw createHttpError(400, 'Username and password are required');
    }

    const user = await usersRepository.findByUsername(username.toLowerCase());
    const passwordMatches = user?.passwordHash && await verifyPassword(password, user.passwordHash);
    if (!passwordMatches) {
        throw createHttpError(401, 'Wrong username or password');
    }

    const token = await createSession(user._id);
    sendJson(response, 200, { token, user: toPublicUser(user) });
}

function toPublicUser(user) {
    return { username: user.username, displayName: user.displayName };
}

module.exports = { handleLogin };
