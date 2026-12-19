const fs = require('node:fs');
const path = require('node:path');
const { parseEnv } = require('node:util');

const CONFIG_FILE = path.join(__dirname, 'config.cfg');

const settings = parseEnv(fs.readFileSync(CONFIG_FILE, 'utf8'));

const config = {
    liveServerUrl: readText('LIVE_SERVER_URL'),
    localServerUrl: readText('LOCAL_SERVER_URL'),
    githubLoginTimeoutMs: readNumber('LOGIN_TIMEOUT_MS_GITHUB'),
    window: {
        width: readNumber('WINDOW_WIDTH'),
        height: readNumber('WINDOW_HEIGHT'),
        minWidth: readNumber('WINDOW_MIN_WIDTH'),
        minHeight: readNumber('WINDOW_MIN_HEIGHT'),
    },
    page: {
        sessionStorageKey: readText('SESSION_STORAGE_KEY'),
        username: { minLength: readNumber('USERNAME_MIN_LENGTH'), maxLength: readNumber('USERNAME_MAX_LENGTH') },
        password: { minLength: readNumber('PASSWORD_MIN_LENGTH') },
        maxPhotoBytes: readNumber('MAX_PHOTO_BYTES'),
    },
};

function readText(name) {
    const value = settings[name];
    if (!value) {
        throw new Error(`Missing setting ${name} in ${CONFIG_FILE}`);
    }
    return value;
}

function readNumber(name) {
    const value = Number(readText(name));
    if (!Number.isFinite(value)) {
        throw new Error(`Setting ${name} in ${CONFIG_FILE} must be a number`);
    }
    return value;
}

module.exports = config;
