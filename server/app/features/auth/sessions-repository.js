const database = require('../../db/database.js');

async function create(session) {
    await sessions().insertOne(session);
}

function findByTokenHashCreatedAfter(tokenHash, oldestCreatedAt) {
    return sessions().findOne({ tokenHash, createdAt: { $gt: oldestCreatedAt } });
}

function sessions() {
    return database.getDb().collection('sessions');
}

module.exports = { create, findByTokenHashCreatedAfter };
