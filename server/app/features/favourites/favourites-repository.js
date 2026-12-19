const database = require('../../db/database.js');

async function removeRecipe(recipeId) {
    await favourites().deleteMany({ recipeId });
}

function favourites() {
    return database.getDb().collection('favourites');
}

module.exports = { removeRecipe };
