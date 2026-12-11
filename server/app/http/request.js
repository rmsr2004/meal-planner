const { json } = require('node:stream/consumers');
const config = require('../../config.js');
const errors = require('../shared/errors.js');
const { success, failure } = require('../shared/result.js');

async function readJsonBody(message) {
    const length = Number(message.headers['content-length']);
    if (!length) {
        return failure(errors.MISSING_CONTENT_LENGTH);
    }
    if (length > config.maxBodyBytes) {
        return failure(errors.BODY_TOO_LARGE);
    }

    let body;
    try {
        body = await json(message);
    } catch {
        return failure(errors.INVALID_JSON);
    }

    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        return failure(errors.BODY_NOT_AN_OBJECT);
    }
    return success(body);
}

function readCookie(message, name) {
    const cookies = (message.headers.cookie ?? '').split(';').map((cookie) => cookie.trim().split('='));
    const cookie = cookies.find(([cookieName]) => cookieName === name);
    return cookie ? cookie[1] : null;
}

module.exports = { readJsonBody, readCookie };
