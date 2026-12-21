function getOwnRecipes(token) {
    return request('/me/recipes', { token });
}

function getFavouriteRecipes(token) {
    return request('/me/favourites', { token });
}

function getRecipes(token, filters) {
    const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    return request(`/recipes?${query}`, { token });
}

function getRecipe(token, recipeId) {
    return request(`/recipes/${recipeId}`, { token });
}

function createRecipe(token, recipe) {
    return request('/recipes', { method: 'POST', body: recipe, token });
}

function updateRecipe(token, recipeId, recipe) {
    return request(`/recipes/${recipeId}`, { method: 'PUT', body: recipe, token });
}

function setRecipePhoto(token, recipeId, photo) {
    return request(`/recipes/${recipeId}/photo`, { method: 'POST', body: photo, token });
}

function removeRecipePhoto(token, recipeId) {
    return request(`/recipes/${recipeId}/photo`, { method: 'DELETE', token });
}

function deleteRecipe(token, recipeId) {
    return request(`/recipes/${recipeId}`, { method: 'DELETE', token });
}

function setFavourite(token, recipeId, favourite) {
    return request(`/me/favourites/${recipeId}`, { method: favourite ? 'PUT' : 'DELETE', token });
}
