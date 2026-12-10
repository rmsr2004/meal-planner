const database = require('./db/database.js');
const { sendJson } = require('./http/response.js');

const routes = [
    { method: 'GET', path: '/health', handler: handleHealth, description: 'Returns 200 when the API and the database are up' },
];

async function router(message, response) {
    try {
        const { pathname } = new URL(message.url, 'http://localhost');
        const route = routes.find(
            (candidate) => candidate.method === message.method && candidate.path === pathname,
        );

        if (!route) {
            sendJson(response, 404, { error: 'Route not found' });
            return;
        }

        await route.handler(message, response);
    } catch (error) {
        console.error(error);
        sendJson(response, 500, { error: 'Internal server error' });
    }
}

async function handleHealth(message, response) {
    try {
        await database.getDb().command({ ping: 1 });
        sendJson(response, 200, { status: 'ok' });
    } catch {
        sendJson(response, 503, { status: 'error', database: 'unreachable' });
    }
}

module.exports = router;
