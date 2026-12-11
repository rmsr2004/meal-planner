const database = require('../../db/database.js');

function sessions() {
    return database.getDb().collection('sessions');
}

async function create(session) {
    await sessions().insertOne(session);
}

module.exports = { create };
