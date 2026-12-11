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

function sendText(response, status, text) {
    response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(text);
}

module.exports = { sendError, sendJson, sendRedirect, sendText };
