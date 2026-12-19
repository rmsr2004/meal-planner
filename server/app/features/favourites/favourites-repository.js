const database = require('../../db/database.js');

async function findRecipeIds(userId) {
    const userFavourites = await favourites().find({ userId }).toArray();
    return userFavourites.map((favourite) => favourite.recipeId);
}

async function removeRecipe(recipeId) {
    await favourites().deleteMany({ recipeId });
}

function favourites() {
    return database.getDb().collection('favourites');
}

module.exports = { findRecipeIds, removeRecipe };
