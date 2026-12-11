const config = require('../../../config.js');
const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');
const { hashPassword, verifyPassword } = require('./passwords.js');
const usersRepository = require('./users-repository.js');
const { createSession } = require('./sessions.js');

const USERNAME_PATTERN = new RegExp(`^[a-zA-Z0-9._-]{${config.username.minLength},${config.username.maxLength}}$`);

async function registerUser({ username, password }) {
    if (typeof username !== 'string' || !USERNAME_PATTERN.test(username)) {
        return failure(errors.INVALID_USERNAME);
    }
    if (typeof password !== 'string' || password.length < config.password.minLength || password.length > config.password.maxLength) {
        return failure(errors.INVALID_PASSWORD);
    }

    const created = await usersRepository.createIfUsernameFree({
        username: username.toLowerCase(),
        displayName: username,
        passwordHash: await hashPassword(password),
        createdAt: new Date(),
    });
    if (!created.success) {
        return created;
    }

    return success(await startSessionFor(created.value));
}

async function logIn({ username, password }) {
    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
        return failure(errors.MISSING_CREDENTIALS);
    }

    const user = await usersRepository.findByUsername(username.toLowerCase());
    const passwordMatches = user?.passwordHash && await verifyPassword(password, user.passwordHash);
    if (!passwordMatches) {
        return failure(errors.WRONG_CREDENTIALS);
    }

    return success(await startSessionFor(user));
}

async function startSessionFor(user) {
    const token = await createSession(user._id);
    return { token, user: toPublicUser(user) };
}

function toPublicUser(user) {
    return { username: user.username, displayName: user.displayName, avatarUrl: user.avatarUrl };
}

module.exports = { registerUser, logIn, toPublicUser };
