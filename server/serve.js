const http = require('node:http');
const config = require('./config.js');
const database = require('./database.js');

let db;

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
        await db.command({ ping: 1 });
        sendJson(response, 200, { status: 'ok' });
    } catch {
        sendJson(response, 503, { status: 'error', database: 'unreachable' });
    }
}

function sendJson(response, status, body) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify(body));
}

async function main() {
    try {
        db = await database.connect();
    } catch (error) {
        console.error(`Could not connect to MongoDB at ${config.mongoUrl}: ${error.message}`);
        process.exit(1);
    }

    const server = http.createServer(router).listen(config.port, () => {
        console.log(`Server running at http://localhost:${config.port}/`);
    });

    for (const signal of ['SIGINT', 'SIGTERM']) {
        process.on(signal, async () => {
            server.close();
            await database.close();
            process.exit(0);
        });
    }
}

main();
