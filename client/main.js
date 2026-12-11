const { app, ipcMain, BrowserWindow } = require('electron');
const path = require('node:path');

const LIVE_SERVER_URL = 'http://10.17.0.211:3000';
const LOCAL_SERVER_URL = 'http://localhost:3000';

async function main() {
    await app.whenReady();

    const serverUrl = process.argv.includes('--local') ? LOCAL_SERVER_URL : LIVE_SERVER_URL;
    ipcMain.handle('get-server-url', () => serverUrl);

    const window = new BrowserWindow({
        webPreferences: { preload: path.join(__dirname, 'window/renderer.js'), contextIsolation: false },
        width: 1100,
        height: 750,
        minWidth: 1024,
        minHeight: 700,
        title: 'Meal Planner',
    });

    window.menuBarVisible = false;

    window.on('closed', () => app.quit());
    window.loadFile('window/index.html');
}

main();
