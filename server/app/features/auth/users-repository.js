const database = require('../../db/database.js');

function users() {
    return database.getDb().collection('users');
}

function findByUsername(username) {
    return users().findOne({ username });
}

module.exports = { findByUsername };
