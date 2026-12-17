const database = require('../../db/database.js');

async function isFavourite(userId, recipeId) {
    return await favourites().countDocuments({ userId, recipeId }, { limit: 1 }) > 0;
}

async function add(userId, recipeId) {
    await favourites().updateOne({ userId, recipeId }, { $setOnInsert: { createdAt: new Date() } }, { upsert: true });
}

async function remove(userId, recipeId) {
    await favourites().deleteOne({ userId, recipeId });
}

function favourites() {
    return database.getDb().collection('favourites');
}

module.exports = { isFavourite, add, remove };
