function sendError(response, error) {
    sendJson(response, error.status, { error: error.message });
}

function sendJson(response, status, body) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify(body));
}

module.exports = { sendError, sendJson };
