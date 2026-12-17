function getOwnRecipes(token) {
    return request('/me/recipes', { token });
}

function getRecipes(token, filters) {
    const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    return request(`/recipes?${query}`, { token });
}

function getRecipe(token, recipeId) {
    return request(`/recipes/${encodeURIComponent(recipeId)}`, { token });
}
