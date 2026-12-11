const { ipcRenderer } = require('electron');

window.config = ipcRenderer.sendSync('get-page-config');

async function startup() {
    connectTo(await ipcRenderer.invoke('get-server-url'));
    startApp();
}

document.addEventListener('DOMContentLoaded', startup);
