const { app, ipcMain, BrowserWindow } = require('electron');
const path = require('node:path');
const config = require('./config.js');

async function main() {
    await app.whenReady();

    const serverUrl = process.argv.includes('--local') ? config.localServerUrl : config.liveServerUrl;

    const window = new BrowserWindow({
        webPreferences: { preload: path.join(__dirname, 'window/renderer.js'), contextIsolation: false },
        ...config.window,
        title: 'Meal Planner',
    });

    ipcMain.handle('get-server-url', () => serverUrl);
    ipcMain.on('get-page-config', (event) => {
        event.returnValue = config.page;
    });

    window.menuBarVisible = false;

    window.on('closed', () => app.quit());
    window.loadFile('window/index.html');
}

main();
