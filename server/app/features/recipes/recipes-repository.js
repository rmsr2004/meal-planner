const database = require('../../db/database.js');

const SUMMARY_FIELDS = { title: 1, timeMin: 1, serves: 1, tags: 1, photoUrl: 1 };

function findMatching(filter) {
    return recipes().find(filter, { projection: SUMMARY_FIELDS }).collation({ locale: 'en' }).sort({ title: 1 }).toArray();
}

function findById(id) {
    return recipes().findOne({ _id: id });
}

function findByIds(ids) {
    return recipes().find({ _id: { $in: ids } }).toArray();
}

function findByAuthor(authorId) {
    return recipes().find({ authorId }).collation({ locale: 'en' }).sort({ title: 1 }).toArray();
}

async function insert(recipe) {
    const { insertedId } = await recipes().insertOne(recipe);
    return { ...recipe, _id: insertedId };
}

function update(id, fields) {
    return recipes().findOneAndUpdate({ _id: id }, { $set: fields }, { returnDocument: 'after' });
}

async function remove(id) {
    await recipes().deleteOne({ _id: id });
}

function recipes() {
    return database.getDb().collection('recipes');
}

module.exports = { findMatching, findById, findByIds, findByAuthor, insert, update, remove };
