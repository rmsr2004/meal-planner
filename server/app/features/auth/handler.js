const createHttpError = require('../../http/errors.js');
const { readJsonBody } = require('../../http/request.js');
const { sendJson } = require('../../http/response.js');
const { hashPassword, verifyPassword } = require('./passwords.js');
const usersRepository = require('./users-repository.js');
const { createSession } = require('./sessions.js');

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,20}$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

async function handleRegister(message, response) {
    const { username, password } = await readJsonBody(message);
    if (typeof username !== 'string' || !USERNAME_PATTERN.test(username)) {
        throw createHttpError(400, 'Username must be 3 to 20 letters, numbers, dots, dashes or underscores');
    }
    if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
        throw createHttpError(400, `Password must be ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters long`);
    }

    const user = await usersRepository.createIfUsernameFree({
        username: username.toLowerCase(),
        displayName: username,
        passwordHash: await hashPassword(password),
        createdAt: new Date(),
    });
    
    if (!user) {
        throw createHttpError(409, 'Username already taken');
    }

    const token = await createSession(user._id);
    sendJson(response, 201, { token, user: toPublicUser(user) });
}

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

module.exports = { handleRegister, handleLogin };
