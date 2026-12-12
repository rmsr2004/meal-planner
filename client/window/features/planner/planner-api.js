function getPlan(token, weekStart) {
    return request(`/plans/${weekStart}`, { token });
}

function clearSlot(token, weekStart, day, meal) {
    return request(`/plans/${weekStart}/slots/${day}/${meal}`, { method: 'DELETE', token });
}
