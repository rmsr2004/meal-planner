const { ipcRenderer } = require('electron');

window.config = ipcRenderer.sendSync('get-page-config');

async function startup() {
    connectTo(await ipcRenderer.invoke('get-server-url'));
    startApp({
        openGithubLogin: () => ipcRenderer.invoke('github-login'),
        cancelGithubLogin: () => ipcRenderer.invoke('github-login-cancel'),
    });
}

document.addEventListener('DOMContentLoaded', startup);
