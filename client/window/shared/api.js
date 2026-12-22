let serverUrl = null;
let notifySessionExpired = null;

function connectTo(url) {
    serverUrl = url;
}

function setupApi({ onSessionExpired }) {
    notifySessionExpired = onSessionExpired;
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
        const problem = createApiError(response.status, data?.error ?? `The server answered with status ${response.status}`);
        if (token && problem.status === 401) {
            notifySessionExpired(token, problem.message);
        }
        throw problem;
    }
    return data;
}

// The server builds photo addresses from its PUBLIC_URL, which this computer may not be able to reach.
function toReachablePhotoUrl(photoUrl) {
    return photoUrl && `${serverUrl}${new URL(photoUrl, serverUrl).pathname}`;
}

function createApiError(status, message) {
    return { status, message };
}
