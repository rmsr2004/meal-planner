const recipesRepository = require('./recipes-repository.js');

async function listRecipes() {
    const recipes = await recipesRepository.findAll();
    return recipes.map(toRecipeSummary);
}

async function listOwnRecipes(userId) {
    const recipes = await recipesRepository.findByAuthor(userId);
    return recipes.map(toRecipeSummary);
}

function toRecipeSummary(recipe) {
    return {
        id: recipe._id.toString(),
        title: recipe.title,
        timeMin: recipe.timeMin,
        serves: recipe.serves,
        tags: recipe.tags,
        photoUrl: recipe.photoUrl,
    };
}

module.exports = { listRecipes, listOwnRecipes, toRecipeSummary };
