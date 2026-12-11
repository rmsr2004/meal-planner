function register(username, password) {
    return request('/auth/register', { method: 'POST', body: { username, password } });
}

function login(username, password) {
    return request('/auth/login', { method: 'POST', body: { username, password } });
}

function getCurrentUser(token) {
    return request('/auth/me', { token });
}

function logout(token) {
    return request('/auth/logout', { method: 'POST', token });
}
