const { ipcRenderer } = require('electron');

window.config = ipcRenderer.sendSync('get-page-config');

async function startup() {
    document.body.classList.add(`platform-${process.platform}`);
    connectTo(await ipcRenderer.invoke('get-server-url'));
    startApp({
        openGithubLogin: () => ipcRenderer.invoke('github-login'),
        cancelGithubLogin: () => ipcRenderer.invoke('github-login-cancel'),
        takeOpenedRecipe: () => ipcRenderer.invoke('take-opened-recipe'),
        onRecipeLinkOpened: (listener) => ipcRenderer.on('recipe-link-opened', () => listener()),
    });
}

document.addEventListener('DOMContentLoaded', startup);
