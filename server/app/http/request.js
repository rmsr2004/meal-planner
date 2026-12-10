const { json } = require('node:stream/consumers');
const createHttpError = require('./errors.js');

const MAX_BODY_BYTES = 100 * 1024;

async function readJsonBody(message) {
    const length = Number(message.headers['content-length']);
    if (!length) {
        throw createHttpError(411, 'Request body is missing its Content-Length');
    }
    if (length > MAX_BODY_BYTES) {
        throw createHttpError(413, 'Request body is too large');
    }

    const body = await json(message).catch(() => {
        throw createHttpError(400, 'Request body must be valid JSON');
    });

    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        throw createHttpError(400, 'Request body must be a JSON object');
    }
    return body;
}

module.exports = { readJsonBody };
