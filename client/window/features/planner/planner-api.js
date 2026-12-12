function getPlan(token, weekStart) {
    return request(`/plans/${weekStart}`, { token });
}
