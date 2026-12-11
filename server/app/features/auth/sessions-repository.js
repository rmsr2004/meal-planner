const database = require('../../db/database.js');

async function create(session) {
    await sessions().insertOne(session);
}

function sessions() {
    return database.getDb().collection('sessions');
}

module.exports = { create };
