const crypto = require('node:crypto');
const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');
const sessionsRepository = require('./sessions-repository.js');
const usersRepository = require('./users-repository.js');

const SESSION_LIFETIME_SECONDS = 7 * 24 * 60 * 60;

async function createSession(userId) {
    const token = crypto.randomBytes(32).toString('hex');
    await sessionsRepository.create({ tokenHash: hashToken(token), userId, createdAt: new Date() });
    return token;
}

async function deleteSession(token) {
    await sessionsRepository.deleteByTokenHash(hashToken(token));
}

async function requireUser(message) {
    const token = readToken(message);
    if (!token) {
        return failure(errors.NOT_LOGGED_IN);
    }

    const oldestValid = new Date(Date.now() - SESSION_LIFETIME_SECONDS * 1000);
    const session = await sessionsRepository.findByTokenHashCreatedAfter(hashToken(token), oldestValid);
    const user = session && await usersRepository.findById(session.userId);
    if (!user) {
        return failure(errors.SESSION_EXPIRED);
    }
    return success(user);
}

function readToken(message) {
    const match = /^Bearer ([0-9a-f]{64})$/i.exec(message.headers.authorization ?? '');
    return match ? match[1].toLowerCase() : null;
}

function hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = { SESSION_LIFETIME_SECONDS, createSession, deleteSession, readToken, requireUser };
