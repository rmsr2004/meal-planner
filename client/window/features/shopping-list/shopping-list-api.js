function getShoppingList(token, weekStart) {
    return request(`/shopping-list/${weekStart}`, { token });
}

function setBought(token, weekStart, ingredient, bought) {
    const ingredientPath = encodeURIComponent(ingredient);
    return request(`/shopping-list/${weekStart}/items/${ingredientPath}`, { method: 'PUT', body: { bought }, token });
}
