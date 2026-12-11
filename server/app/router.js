const errors = require('./shared/errors.js');
const { sendError } = require('./http/response.js');
const {
    handleRegister, handleLogin, handleMe, handleLogout, handleGithubStart, handleGithubCallback, handleGithubExchange,
} = require('./features/auth/handler.js');
const { handleHealth } = require('./features/health/handler.js');

const routes = [
    { method: 'GET', path: '/health', handler: handleHealth, description: 'Returns 200 when the API and the database are up' },
    { method: 'POST', path: '/auth/register', handler: handleRegister, description: 'Creates an account and logs it in; returns a session token' },
    { method: 'POST', path: '/auth/login', handler: handleLogin, description: 'Logs in with username and password; returns a session token' },
    { method: 'GET', path: '/auth/me', handler: handleMe, description: 'Returns the logged-in user (used to restore the session on startup)' },
    { method: 'POST', path: '/auth/logout', handler: handleLogout, description: 'Deletes the current session' },
    { method: 'GET', path: '/auth/github/start', handler: handleGithubStart, description: 'Opened in the browser by the app; redirects to GitHub to start the OAuth login' },
    { method: 'GET', path: '/auth/github/callback', handler: handleGithubCallback, description: 'GitHub redirects here; sends a one-time code back to the app on 127.0.0.1' },
    { method: 'POST', path: '/auth/github/exchange', handler: handleGithubExchange, description: 'Trades the one-time code for a session token' },
];

async function router(message, response) {
    allowCrossOrigin(response);
    if (message.method === 'OPTIONS') {
        response.writeHead(204).end();
        return;
    }

    try {
        const { pathname } = new URL(message.url, 'http://localhost');
        const route = routes.find(
            (candidate) => candidate.method === message.method && candidate.path === pathname,
        );

        if (!route) {
            sendError(response, errors.ROUTE_NOT_FOUND);
            return;
        }

        await route.handler(message, response);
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

module.exports = router;
