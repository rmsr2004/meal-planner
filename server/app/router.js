const errors = require('./shared/errors.js');
const { sendError } = require('./http/response.js');
const {
    handleRegister, handleLogin, handleMe, handleLogout, handleGithubStart, handleGithubCallback, handleGithubExchange,
} = require('./features/auth/handler.js');
const { handleAddFavourite, handleRemoveFavourite } = require('./features/favourites/handler.js');
const { handleHealth } = require('./features/health/handler.js');
const { handleGetPlan, handleSetSlot, handleClearSlot } = require('./features/plans/handler.js');
const { handleListRecipes, handleGetRecipe, handleListOwnRecipes } = require('./features/recipes/handler.js');

const routes = [
    { method: 'GET', path: '/health', handler: handleHealth, description: 'Returns 200 when the API and the database are up' },
    { method: 'POST', path: '/auth/register', handler: handleRegister, description: 'Creates an account and logs it in; returns a session token' },
    { method: 'POST', path: '/auth/login', handler: handleLogin, description: 'Logs in with username and password; returns a session token' },
    { method: 'GET', path: '/auth/me', handler: handleMe, description: 'Returns the logged-in user (used to restore the session on startup)' },
    { method: 'POST', path: '/auth/logout', handler: handleLogout, description: 'Deletes the current session' },
    { method: 'GET', path: '/auth/github/start', handler: handleGithubStart, description: 'Opened in the browser by the app; redirects to GitHub to start the OAuth login' },
    { method: 'GET', path: '/auth/github/callback', handler: handleGithubCallback, description: 'GitHub redirects here; sends a one-time code back to the app on 127.0.0.1' },
    { method: 'POST', path: '/auth/github/exchange', handler: handleGithubExchange, description: 'Trades the one-time code for a session token' },
    { method: 'GET', path: '/plans/:weekStart', handler: handleGetPlan, description: 'Returns the plan for the week starting on that Monday (YYYY-MM-DD), or an empty plan' },
    { method: 'PUT', path: '/plans/:weekStart/slots/:day/:meal', handler: handleSetSlot, description: 'Puts a recipe in a slot of the plan, replacing any recipe already there; returns the updated plan' },
    { method: 'DELETE', path: '/plans/:weekStart/slots/:day/:meal', handler: handleClearSlot, description: 'Clears a slot of the plan; returns the updated plan' },
    { method: 'GET', path: '/recipes', handler: handleListRecipes, description: 'Lists the recipes of every user, sorted by title; filtered by text (search) and tag' },
    { method: 'GET', path: '/recipes/:id', handler: handleGetRecipe, description: 'Returns a recipe with its author, ingredients, steps and whether it is a favourite' },
    { method: 'GET', path: '/me/recipes', handler: handleListOwnRecipes, description: 'Lists the recipes created by the logged-in user, sorted by title' },
    { method: 'PUT', path: '/me/favourites/:recipeId', handler: handleAddFavourite, description: 'Adds a recipe to the favourites of the logged-in user' },
    { method: 'DELETE', path: '/me/favourites/:recipeId', handler: handleRemoveFavourite, description: 'Removes a recipe from the favourites of the logged-in user' },
];

async function router(message, response) {
    allowCrossOrigin(response);
    if (message.method === 'OPTIONS') {
        response.writeHead(204).end();
        return;
    }

    try {
        const { pathname } = new URL(message.url, 'http://localhost');
        const match = findRoute(message.method, pathname);

        if (!match) {
            sendError(response, errors.ROUTE_NOT_FOUND);
            return;
        }

        await match.route.handler(message, response, match.params);
    } catch (error) {
        console.error(error);
        sendError(response, errors.INTERNAL_ERROR);
    }
}

function allowCrossOrigin(response) {
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function findRoute(method, pathname) {
    for (const route of routes) {
        const params = route.method === method && matchPath(route.path, pathname);
        if (params) {
            return { route, params };
        }
    }
    return null;
}

function matchPath(pattern, pathname) {
    const patternSegments = pattern.split('/');
    const pathSegments = pathname.split('/');
    if (patternSegments.length !== pathSegments.length) {
        return null;
    }

    const params = {};
    for (const [index, patternSegment] of patternSegments.entries()) {
        if (patternSegment.startsWith(':')) {
            params[patternSegment.slice(1)] = decodeSegment(pathSegments[index]);
        } else if (patternSegment !== pathSegments[index]) {
            return null;
        }
    }
    return Object.values(params).includes(null) ? null : params;
}

function decodeSegment(segment) {
    try {
        return decodeURIComponent(segment);
    } catch {
        return null;
    }
}

module.exports = router;
