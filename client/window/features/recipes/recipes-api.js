function getOwnRecipes(token) {
    return request('/me/recipes', { token });
}
