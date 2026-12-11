const crypto = require('node:crypto');
const sessionsRepository = require('./sessions-repository.js');

const SESSION_LIFETIME_SECONDS = 7 * 24 * 60 * 60;

function hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
}

async function createSession(userId) {
    const token = crypto.randomBytes(32).toString('hex');
    await sessionsRepository.create({ tokenHash: hashToken(token), userId, createdAt: new Date() });
    return token;
}

module.exports = { SESSION_LIFETIME_SECONDS, createSession };
