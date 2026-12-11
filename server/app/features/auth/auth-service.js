const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');
const { hashPassword, verifyPassword } = require('./passwords.js');
const usersRepository = require('./users-repository.js');
const { createSession } = require('./sessions.js');

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,20}$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

async function registerUser({ username, password }) {
    if (typeof username !== 'string' || !USERNAME_PATTERN.test(username)) {
        return failure(errors.INVALID_USERNAME);
    }
    if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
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
    return { username: user.username, displayName: user.displayName };
}

module.exports = { registerUser, logIn, toPublicUser };
