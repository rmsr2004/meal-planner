let serverUrl = null;

function connectTo(url) {
    serverUrl = url;
}

async function request(path, { method = 'GET', body, token } = {}) {
    const isFile = body instanceof Blob;
    const headers = {};
    if (body && !isFile) {
        headers['Content-Type'] = 'application/json';
    }
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    let response;
    try {
        response = await fetch(`${serverUrl}${path}`, {
            method,
            headers,
            body: isFile ? body : body && JSON.stringify(body),
        });
    } catch {
        throw createApiError(0, 'Could not reach the server. Check your connection and try again.');
    }

    const data = await response.json().catch(() => null);
    if (!response.ok) {
        throw createApiError(response.status, data?.error ?? `The server answered with status ${response.status}`);
    }
    return data;
}

function createApiError(status, message) {
    return { status, message };
}
