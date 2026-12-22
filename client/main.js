const { app, ipcMain, nativeTheme, shell, BrowserWindow } = require('electron');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const config = require('./config.js');
const { desktopName } = require('./package.json');

const APP_LINK_PROTOCOL = 'mealplanner';
const RECIPE_LINK_PATTERN = /^mealplanner:\/\/recipes\/([0-9a-f]{24})\/?$/i;
const GITHUB_DONE_PATH = '/github-done';
const GITHUB_DONE_PAGE = fs.readFileSync(path.join(__dirname, 'github-done.html'));
const IS_WAYLAND = process.platform === 'linux' && process.env.XDG_SESSION_TYPE === 'wayland';
const TITLE_BAR_OVERLAY = { color: 'rgba(255, 255, 255, 0)', symbolColor: '#1c1c1a', height: 40 };

let pendingGithubLogin = null;
let mainWindow = null;
let openedRecipeId = null;

async function main() {
    if (!app.requestSingleInstanceLock()) {
        app.quit();
        return;
    }
    listenForAppLinks();

    await app.whenReady();

    // The page is light only, and Windows tints the caption button hover from the system theme.
    nativeTheme.themeSource = 'light';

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
    ipcMain.handle('take-opened-recipe', takeOpenedRecipe);
    mainWindow = window;

    window.menuBarVisible = false;

    window.on('closed', () => app.quit());
    window.loadFile('window/index.html');
}

function listenForAppLinks() {
    if (process.defaultApp) {
        const appArguments = [__dirname, ...process.argv.filter((argument) => argument === '--local')];
        if (process.platform === 'linux') {
            installDesktopEntry([process.execPath, ...appArguments]);
        }
        app.setAsDefaultProtocolClient(APP_LINK_PROTOCOL, process.execPath, appArguments);
    } else {
        app.setAsDefaultProtocolClient(APP_LINK_PROTOCOL);
    }

    receiveAppLink(process.argv);
    app.on('open-url', (event, url) => {
        event.preventDefault();
        receiveAppLink([url]);
    });
    app.on('second-instance', (event, argv) => receiveAppLink(argv));
}

function installDesktopEntry(command) {
    const dataFolder = process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local/share');
    const applicationsFolder = path.join(dataFolder, 'applications');
    const quotedCommand = command.map((part) => `"${part}"`).join(' ');
    const entry = [
        '[Desktop Entry]',
        'Type=Application',
        'Name=Meal Planner',
        `Exec=${quotedCommand} %u`,
        `MimeType=x-scheme-handler/${APP_LINK_PROTOCOL};`,
        'NoDisplay=true',
        '',
    ].join('\n');

    fs.mkdirSync(applicationsFolder, { recursive: true });
    fs.writeFileSync(path.join(applicationsFolder, desktopName), entry);
    spawnSync('update-desktop-database', [applicationsFolder]);
}

function receiveAppLink(args) {
    const recipeId = args.map((argument) => RECIPE_LINK_PATTERN.exec(argument)?.[1]).find(Boolean);
    if (recipeId) {
        openedRecipeId = recipeId;
    }
    if (!mainWindow) {
        return;
    }

    bringToFront(mainWindow);
    if (recipeId) {
        mainWindow.webContents.send('recipe-link-opened');
    }
}

function takeOpenedRecipe() {
    const recipeId = openedRecipeId;
    openedRecipeId = null;
    return recipeId;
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

    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' });
    response.end(GITHUB_DONE_PAGE);
    finishGithubLogin(Object.fromEntries(url.searchParams));
    bringToFront(window);
}

function bringToFront(window) {
    if (window.isMinimized()) {
        window.restore();
    }
    if (IS_WAYLAND && !window.isFocused()) {
        window.hide();
    }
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
