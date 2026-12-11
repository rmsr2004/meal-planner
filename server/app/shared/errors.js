const config = require('../../config.js');

const errors = {
    MISSING_CONTENT_LENGTH: { code: 'MISSING_CONTENT_LENGTH', status: 411, message: 'Request body is missing its Content-Length' },
    BODY_TOO_LARGE: { code: 'BODY_TOO_LARGE', status: 413, message: 'Request body is too large' },
    INVALID_JSON: { code: 'INVALID_JSON', status: 400, message: 'Request body must be valid JSON' },
    BODY_NOT_AN_OBJECT: { code: 'BODY_NOT_AN_OBJECT', status: 400, message: 'Request body must be a JSON object' },
    ROUTE_NOT_FOUND: { code: 'ROUTE_NOT_FOUND', status: 404, message: 'Route not found' },
    INTERNAL_ERROR: { code: 'INTERNAL_ERROR', status: 500, message: 'Internal server error' },

    INVALID_USERNAME: { code: 'INVALID_USERNAME', status: 400, message: `Username must be ${config.username.minLength} to ${config.username.maxLength} letters, numbers, dots, dashes or underscores` },
    INVALID_PASSWORD: { code: 'INVALID_PASSWORD', status: 400, message: `Password must be ${config.password.minLength} to ${config.password.maxLength} characters long` },
    MISSING_CREDENTIALS: { code: 'MISSING_CREDENTIALS', status: 400, message: 'Username and password are required' },
    WRONG_CREDENTIALS: { code: 'WRONG_CREDENTIALS', status: 401, message: 'Wrong username or password' },
    NOT_LOGGED_IN: { code: 'NOT_LOGGED_IN', status: 401, message: 'You need to log in first' },
    SESSION_EXPIRED: { code: 'SESSION_EXPIRED', status: 401, message: 'Your session has expired. Log in again.' },
    USERNAME_TAKEN: { code: 'USERNAME_TAKEN', status: 409, message: 'Username already taken' },
};

module.exports = errors;
