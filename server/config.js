const fs = require('node:fs');
const path = require('node:path');
const { parseEnv } = require('node:util');

const CONFIG_FILE = path.join(__dirname, 'config.cfg');

try {
    process.loadEnvFile(path.join(__dirname, '.env'));
} catch (error) {
    if (error.code !== 'ENOENT') {
        throw error;
    }
}

const settings = { ...parseEnv(fs.readFileSync(CONFIG_FILE, 'utf8')), ...process.env };

const config = {
    port: readNumber('PORT'),
    maxBodyBytes: readNumber('MAX_BODY_BYTES'),

    mongoUrl: readText('MONGO_URL'),
    mongoTimeoutMs: readNumber('MONGO_TIMEOUT_MS'),

    sessionLifetimeSeconds: readNumber('SESSION_LIFETIME_SECONDS'),
    username: { minLength: readNumber('USERNAME_MIN_LENGTH'), maxLength: readNumber('USERNAME_MAX_LENGTH') },
    password: { minLength: readNumber('PASSWORD_MIN_LENGTH'), maxLength: readNumber('PASSWORD_MAX_LENGTH') },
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
