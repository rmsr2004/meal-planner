const config = require('../../config.js');

const BYTES_PER_MB = 1024 * 1024;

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

    GITHUB_INVALID_APP_PORT: { code: 'GITHUB_INVALID_APP_PORT', status: 400, message: 'The app did not say where to send the GitHub login result.' },
    GITHUB_NOT_CONFIGURED: { code: 'GITHUB_NOT_CONFIGURED', status: 503, message: 'GitHub login is not available on this server' },
    GITHUB_LOGIN_CANCELLED: { code: 'GITHUB_LOGIN_CANCELLED', status: 400, message: 'GitHub login was cancelled' },
    GITHUB_STATE_INVALID: { code: 'GITHUB_STATE_INVALID', status: 400, message: 'The GitHub login expired or was already used. Try again.' },
    GITHUB_LOGIN_FAILED: { code: 'GITHUB_LOGIN_FAILED', status: 502, message: 'Could not log in with GitHub. Try again.' },
    GITHUB_APP_CODE_INVALID: { code: 'GITHUB_APP_CODE_INVALID', status: 400, message: 'The GitHub login expired or was already used. Try again.' },

    INVALID_WEEK_START: { code: 'INVALID_WEEK_START', status: 400, message: 'Week must start on a Monday, written as YYYY-MM-DD' },
    INVALID_DAY: { code: 'INVALID_DAY', status: 400, message: 'Day must be one of mon, tue, wed, thu, fri, sat, sun' },
    INVALID_MEAL: { code: 'INVALID_MEAL', status: 400, message: 'Meal must be one of breakfast, lunch, dinner' },
    EMPTY_SLOT: { code: 'EMPTY_SLOT', status: 404, message: 'There is no meal in that slot to move' },
    INVALID_RECIPE_ID: { code: 'INVALID_RECIPE_ID', status: 400, message: 'recipeId must be a valid recipe id' },
    RECIPE_NOT_FOUND: { code: 'RECIPE_NOT_FOUND', status: 404, message: 'Recipe not found' },
    NOT_RECIPE_AUTHOR: { code: 'NOT_RECIPE_AUTHOR', status: 403, message: 'Only the author can change this recipe' },
    INVALID_TITLE: { code: 'INVALID_TITLE', status: 400, message: 'Title is required' },
    INVALID_TIME: { code: 'INVALID_TIME', status: 400, message: 'Time must be a positive whole number of minutes' },
    INVALID_SERVES: { code: 'INVALID_SERVES', status: 400, message: 'Serves must be a positive whole number' },
    INVALID_INGREDIENTS: { code: 'INVALID_INGREDIENTS', status: 400, message: 'Add at least one ingredient, each with a name and a positive quantity' },
    INVALID_STEPS: { code: 'INVALID_STEPS', status: 400, message: 'Add at least one step, and leave none of them empty' },
    INVALID_PHOTO: { code: 'INVALID_PHOTO', status: 415, message: 'Photo must be a JPEG, PNG or WebP image' },
    PHOTO_TOO_LARGE: { code: 'PHOTO_TOO_LARGE', status: 413, message: `Photo must be at most ${config.maxPhotoBytes / BYTES_PER_MB} MB` },
    PHOTO_NOT_FOUND: { code: 'PHOTO_NOT_FOUND', status: 404, message: 'Photo not found' },
    INVALID_TAG: { code: 'INVALID_TAG', status: 400, message: 'Tag must be one of Vegetarian, Quick, Soups, Fish, Desserts' },
    SEARCH_TOO_LONG: { code: 'SEARCH_TOO_LONG', status: 400, message: `Search must be at most ${config.searchMaxLength} characters` },

    INVALID_BOUGHT: { code: 'INVALID_BOUGHT', status: 400, message: 'bought must be true or false' },
    INGREDIENT_NOT_FOUND: { code: 'INGREDIENT_NOT_FOUND', status: 404, message: 'Ingredient is not on the shopping list of this week' },
};

module.exports = errors;
