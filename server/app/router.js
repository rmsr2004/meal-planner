const errors = require('./shared/errors.js');
const { sendError } = require('./http/response.js');
const {
    handleRegister, handleLogin, handleMe, handleLogout, handleGithubStart, handleGithubCallback, handleGithubExchange,
} = require('./features/auth/handler.js');
const { handleAddFavourite, handleRemoveFavourite } = require('./features/favourites/handler.js');
const { handleHealth } = require('./features/health/handler.js');
const { handleGetPhoto } = require('./features/photos/handler.js');
const { handleGetPlan, handleSetSlot, handleClearSlot, handleMoveSlot } = require('./features/plans/handler.js');
const {
    handleListRecipes, handleListOwnRecipes, handleListFavouriteRecipes, handleGetRecipe, handleCreateRecipe, handleUpdateRecipe,
    handleSetRecipePhoto, handleRemoveRecipePhoto, handleDeleteRecipe,
} = require('./features/recipes/handler.js');
const { handleGetShoppingList, handleSetBought } = require('./features/shopping-list/handler.js');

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
    { method: 'POST', path: '/plans/:weekStart/moves', handler: handleMoveSlot, description: 'Moves a meal to another slot of the plan, swapping the two if that slot is taken; returns the updated plan' },
    { method: 'GET', path: '/recipes', handler: handleListRecipes, description: 'Lists the recipes of every user, sorted by title; filtered by text (search) and tag' },
    { method: 'POST', path: '/recipes', handler: handleCreateRecipe, description: 'Creates a recipe owned by the logged-in user; returns the full recipe' },
    { method: 'GET', path: '/recipes/:id', handler: handleGetRecipe, description: 'Returns a recipe with its author, ingredients, steps and whether it is a favourite' },
    { method: 'PUT', path: '/recipes/:id', handler: handleUpdateRecipe, description: 'Replaces the details of a recipe; only its author may do it; returns the full recipe' },
    { method: 'POST', path: '/recipes/:id/photo', handler: handleSetRecipePhoto, description: 'Sets the photo of a recipe from the image in the body, replacing the previous one; only its author may do it; returns the full recipe' },
    { method: 'DELETE', path: '/recipes/:id/photo', handler: handleRemoveRecipePhoto, description: 'Removes the photo of a recipe; only its author may do it; returns the full recipe' },
    { method: 'DELETE', path: '/recipes/:id', handler: handleDeleteRecipe, description: 'Deletes a recipe and removes it from every plan and favourites list; only its author may do it' },
    { method: 'GET', path: '/photos/:id', handler: handleGetPhoto, description: 'Returns a recipe photo; needs no login, so that pages can show it' },
    { method: 'GET', path: '/me/recipes', handler: handleListOwnRecipes, description: 'Lists the recipes created by the logged-in user, sorted by title, with how many plans include each one' },
    { method: 'GET', path: '/me/favourites', handler: handleListFavouriteRecipes, description: 'Lists the favourite recipes of the logged-in user, sorted by title, with how many plans include each one' },
    { method: 'PUT', path: '/me/favourites/:recipeId', handler: handleAddFavourite, description: 'Adds a recipe to the favourites of the logged-in user' },
    { method: 'DELETE', path: '/me/favourites/:recipeId', handler: handleRemoveFavourite, description: 'Removes a recipe from the favourites of the logged-in user' },
    { method: 'GET', path: '/shopping-list/:weekStart', handler: handleGetShoppingList, description: 'Returns the ingredients of every planned meal of the week added up and grouped by category, and how many times each recipe is planned' },
    { method: 'PUT', path: '/shopping-list/:weekStart/items/:ingredient', handler: handleSetBought, description: 'Marks an ingredient of the week as bought or not bought; returns the updated shopping list' },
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
