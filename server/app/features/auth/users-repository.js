const database = require('../../db/database.js');

function findByUsername(username) {
    return users().findOne({ username });
}

function users() {
    return database.getDb().collection('users');
}

module.exports = { findByUsername };
