function getOwnRecipes(token) {
    return request('/me/recipes', { token });
}

function getRecipes(token) {
    return request('/recipes', { token });
}
