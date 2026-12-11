const { MongoClient } = require('mongodb');
const config = require('../../config.js');

const client = new MongoClient(config.mongoUrl, { serverSelectionTimeoutMS: config.mongoTimeoutMs });
let db;

async function connect() {
    await client.connect();
    db = client.db();
    return db;
}

function getDb() {
    return db;
}

async function close() {
    await client.close();
}

module.exports = { connect, getDb, close };
