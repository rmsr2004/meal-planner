function sendError(response, error) {
    sendJson(response, error.status, { error: error.message });
}

function sendJson(response, status, body) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify(body));
}

function sendRedirect(response, location) {
    response.writeHead(302, { Location: location }).end();
}

function sendPhoto(response, { type, data }) {
    response.writeHead(200, {
        'Content-Type': type,
        'Content-Length': data.length,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
    });
    response.end(data);
}

function sendText(response, status, text) {
    response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(text);
}

module.exports = { sendError, sendJson, sendRedirect, sendPhoto, sendText };
