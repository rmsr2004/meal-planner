function getPlan(token, weekStart) {
    return request(`/plans/${weekStart}`, { token });
}

function setSlot(token, weekStart, day, meal, recipeId) {
    return request(`/plans/${weekStart}/slots/${day}/${meal}`, { method: 'PUT', body: { recipeId }, token });
}

function clearSlot(token, weekStart, day, meal) {
    return request(`/plans/${weekStart}/slots/${day}/${meal}`, { method: 'DELETE', token });
}

function moveSlot(token, weekStart, from, to) {
    return request(`/plans/${weekStart}/moves`, { method: 'POST', body: { from, to }, token });
}
