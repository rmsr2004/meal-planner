const errors = require('./shared/errors.js');
const { sendError } = require('./http/response.js');
const { handleRegister, handleLogin, handleMe, handleLogout } = require('./features/auth/handler.js');
const { handleHealth } = require('./features/health/handler.js');

const routes = [
    { method: 'GET', path: '/health', handler: handleHealth, description: 'Returns 200 when the API and the database are up' },
    { method: 'POST', path: '/auth/register', handler: handleRegister, description: 'Creates an account and logs it in; returns a session token' },
    { method: 'POST', path: '/auth/login', handler: handleLogin, description: 'Logs in with username and password; returns a session token' },
    { method: 'GET', path: '/auth/me', handler: handleMe, description: 'Returns the logged-in user (used to restore the session on startup)' },
    { method: 'POST', path: '/auth/logout', handler: handleLogout, description: 'Deletes the current session' },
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
