const { app, ipcMain, shell, BrowserWindow } = require('electron');
const http = require('node:http');
const path = require('node:path');
const config = require('./config.js');

const GITHUB_DONE_PATH = '/github-done';
const TITLE_BAR_OVERLAY = { color: '#00000000', symbolColor: '#1c1c1a', height: 40 };

let pendingGithubLogin = null;

async function main() {
    await app.whenReady();

    const serverUrl = process.argv.includes('--local') ? config.localServerUrl : config.liveServerUrl;

    const window = new BrowserWindow({
        webPreferences: { preload: path.join(__dirname, 'window/renderer.js'), contextIsolation: false },
        ...config.window,
        title: 'Meal Planner',
        titleBarStyle: 'hidden',
        titleBarOverlay: TITLE_BAR_OVERLAY,
    });

    ipcMain.handle('get-server-url', () => serverUrl);
    ipcMain.on('get-page-config', (event) => {
        event.returnValue = config.page;
    });
    ipcMain.handle('github-login', () => startGithubLogin(window, serverUrl));
    ipcMain.handle('github-login-cancel', () => finishGithubLogin({ cancelled: true }));

    window.menuBarVisible = false;

    window.on('closed', () => app.quit());
    window.loadFile('window/index.html');
}

function startGithubLogin(window, serverUrl) {
    finishGithubLogin({ cancelled: true });

    return new Promise((resolve) => {
        const receiver = http.createServer((request, response) => receiveGithubOutcome(request, response, window));
        const timeout = setTimeout(
            () => finishGithubLogin({ error: 'The GitHub login took too long. Try again.' }),
            config.githubLoginTimeoutMs,
        );
        pendingGithubLogin = { receiver, timeout, resolve };

        receiver.listen(0, '127.0.0.1', () => {
            shell.openExternal(`${serverUrl}/auth/github/start?port=${receiver.address().port}`);
        });
    });
}

function receiveGithubOutcome(request, response, window) {
    const url = new URL(request.url, 'http://127.0.0.1');
    if (url.pathname !== GITHUB_DONE_PATH) {
        response.writeHead(404).end();
        return;
    }

    response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', Connection: 'close' });
    response.end('GitHub login finished. You can close this tab and go back to Meal Planner.');
    finishGithubLogin(Object.fromEntries(url.searchParams));
    window.show();
    window.focus();
}

function finishGithubLogin(outcome) {
    if (!pendingGithubLogin) {
        return;
    }

    const { receiver, timeout, resolve } = pendingGithubLogin;
    pendingGithubLogin = null;
    clearTimeout(timeout);
    receiver.close();
    resolve(outcome);
}

main();
