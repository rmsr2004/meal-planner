const database = require('../../db/database.js');

function findById(id) {
    return recipes().findOne({ _id: id });
}

function findByIds(ids) {
    return recipes().find({ _id: { $in: ids } }).toArray();
}

function findByAuthor(authorId) {
    return recipes().find({ authorId }).collation({ locale: 'en' }).sort({ title: 1 }).toArray();
}

function recipes() {
    return database.getDb().collection('recipes');
}

module.exports = { findById, findByIds, findByAuthor };
