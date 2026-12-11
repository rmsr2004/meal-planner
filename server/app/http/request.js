const { json } = require('node:stream/consumers');
const errors = require('../shared/errors.js');
const { success, failure } = require('../shared/result.js');

const MAX_BODY_BYTES = 100 * 1024;

async function readJsonBody(message) {
    const length = Number(message.headers['content-length']);
    if (!length) {
        return failure(errors.MISSING_CONTENT_LENGTH);
    }
    if (length > MAX_BODY_BYTES) {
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

module.exports = { readJsonBody };
