const recipesRepository = require('./recipes-repository.js');

async function listOwnRecipes(userId) {
    const recipes = await recipesRepository.findByAuthor(userId);
    return recipes.map(toRecipeSummary);
}

function toRecipeSummary(recipe) {
    return { id: recipe._id.toString(), title: recipe.title, timeMin: recipe.timeMin };
}

module.exports = { listOwnRecipes, toRecipeSummary };
