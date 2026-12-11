const { ipcRenderer } = require('electron');

async function startup() {
    connectTo(await ipcRenderer.invoke('get-server-url'));
    startApp();
}

document.addEventListener('DOMContentLoaded', startup);
