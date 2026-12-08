const { MongoClient } = require('mongodb');
const config = require('./config.js');

const client = new MongoClient(config.mongoUrl, { serverSelectionTimeoutMS: 5000 });

async function connect() {
    await client.connect();
    return client.db();
}

async function close() {
    await client.close();
}

module.exports = { connect, close };
