const database = require('./db/database.js');
const { sendJson } = require('./http/response.js');

const routes = [
    { method: 'GET', path: '/health', handler: handleHealth, description: 'Returns 200 when the API and the database are up' },
];

function allowCrossOrigin(response) {
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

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
            sendJson(response, 404, { error: 'Route not found' });
            return;
        }

        await route.handler(message, response);
    } catch (error) {
        const status = error.status ?? 500;
        if (status >= 500) {
            console.error(error);
        }
        sendJson(response, status, { error: status >= 500 ? 'Internal server error' : error.message });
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
