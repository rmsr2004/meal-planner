const database = require('../../db/database.js');

function findById(id) {
    return photos().findOne({ _id: id }, { promoteBuffers: true });
}

async function insert(photo) {
    await photos().insertOne(photo);
}

async function removeByRecipe(recipeId) {
    await photos().deleteMany({ recipeId });
}

async function removeByRecipeExcept(recipeId, id) {
    await photos().deleteMany({ recipeId, _id: { $ne: id } });
}

function photos() {
    return database.getDb().collection('photos');
}

module.exports = { findById, insert, removeByRecipe, removeByRecipeExcept };
