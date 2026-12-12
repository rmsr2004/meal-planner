const database = require('../../db/database.js');

function findByIds(ids) {
    return recipes().find({ _id: { $in: ids } }).toArray();
}

function recipes() {
    return database.getDb().collection('recipes');
}

module.exports = { findByIds };
