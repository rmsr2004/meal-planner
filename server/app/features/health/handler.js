const database = require('../../db/database.js');
const { sendJson } = require('../../http/response.js');

async function handleHealth(message, response) {
    try {
        await database.getDb().command({ ping: 1 });
        sendJson(response, 200, { status: 'ok' });
    } catch {
        sendJson(response, 503, { status: 'error', database: 'unreachable' });
    }
}

module.exports = { handleHealth };
