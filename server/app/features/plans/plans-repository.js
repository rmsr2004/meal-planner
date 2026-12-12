const database = require('../../db/database.js');

function findByUserAndWeek(userId, weekStart) {
    return plans().findOne({ userId, weekStart });
}

function plans() {
    return database.getDb().collection('plans');
}

module.exports = { findByUserAndWeek };
