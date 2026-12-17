function getShoppingList(token, weekStart) {
    return request(`/shopping-list/${weekStart}`, { token });
}
