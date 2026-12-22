const crypto = require('node:crypto');
const config = require('../../../config.js');
const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');
const githubLoginsRepository = require('./github-logins-repository.js');
const usersRepository = require('./users-repository.js');
const authService = require('./auth-service.js');
const { createSession } = require('./sessions.js');

const MIN_APP_PORT = 1024;
const MAX_APP_PORT = 65535;
const APP_CODE_PATTERN = /^[0-9a-f]{64}$/;

async function startGithubLogin({ appPort }) {
    if (!isValidAppPort(appPort)) {
        return failure(errors.GITHUB_INVALID_APP_PORT);
    }
    if (!config.github.clientId || !config.github.clientSecret) {
        return failure(errors.GITHUB_NOT_CONFIGURED);
    }

    const state = randomHex();
    await githubLoginsRepository.create({ state, appPort, createdAt: new Date() });

    const authorizeUrl = new URL('/login/oauth/authorize', config.github.oauthUrl);
    authorizeUrl.search = new URLSearchParams({ client_id: config.github.clientId, redirect_uri: callbackUrl(), state });
    return success({ state, authorizeUrl: authorizeUrl.href });
}

async function claimGithubLogin({ state, expectedState }) {
    if (!state || state !== expectedState) {
        return failure(errors.GITHUB_STATE_INVALID);
    }

    const githubLogin = await githubLoginsRepository.claimByStateCreatedAfter(state, oldestValidLogin());
    if (!githubLogin) {
        return failure(errors.GITHUB_STATE_INVALID);
    }
    return success(githubLogin);
}

async function completeGithubLogin(githubLogin, { code, error }) {
    if (error) {
        return failure(errors.GITHUB_LOGIN_CANCELLED);
    }

    const profile = code && await fetchGithubProfile(code);
    if (!profile) {
        return failure(errors.GITHUB_LOGIN_FAILED);
    }

    const user = await findOrCreateUser(profile);
    if (!user) {
        return failure(errors.GITHUB_LOGIN_FAILED);
    }

    const appCode = randomHex();
    await githubLoginsRepository.attachAppCode(githubLogin._id, hashAppCode(appCode), user._id);
    return success({ appCode });
}

async function exchangeAppCode(appCode) {
    if (typeof appCode !== 'string' || !APP_CODE_PATTERN.test(appCode)) {
        return failure(errors.GITHUB_APP_CODE_INVALID);
    }

    const githubLogin = await githubLoginsRepository.takeByAppCodeHashCreatedAfter(hashAppCode(appCode), oldestValidLogin());
    const user = githubLogin && await usersRepository.findById(githubLogin.userId);
    if (!user) {
        return failure(errors.GITHUB_APP_CODE_INVALID);
    }
    return success({ token: await createSession(user._id), user: authService.toPublicUser(user) });
}

function isValidAppPort(appPort) {
    return Number.isInteger(appPort) && appPort >= MIN_APP_PORT && appPort <= MAX_APP_PORT;
}

function randomHex() {
    return crypto.randomBytes(32).toString('hex');
}

function callbackUrl() {
    return `${config.publicUrl}/auth/github/callback`;
}

function oldestValidLogin() {
    return new Date(Date.now() - config.github.loginLifetimeSeconds * 1000);
}

async function fetchGithubProfile(code) {
    try {
        const accessToken = await exchangeCodeForAccessToken(code);
        return accessToken && await fetchProfile(accessToken);
    } catch (error) {
        console.error(error);
        return null;
    }
}

async function exchangeCodeForAccessToken(code) {
    const response = await fetch(new URL('/login/oauth/access_token', config.github.oauthUrl), {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
            client_id: config.github.clientId,
            client_secret: config.github.clientSecret,
            code,
            redirect_uri: callbackUrl(),
        }),
        signal: AbortSignal.timeout(config.github.requestTimeoutMs),
    });
    const body = await response.json();
    return body.access_token ?? null;
}

async function fetchProfile(accessToken) {
    const response = await fetch(new URL('/user', config.github.apiUrl), {
        headers: {
            Accept: 'application/vnd.github+json',
            Authorization: `Bearer ${accessToken}`,
            'User-Agent': 'meal-planner',
        },
        signal: AbortSignal.timeout(config.github.requestTimeoutMs),
    });
    if (!response.ok) {
        return null;
    }

    const { id, login, name, avatar_url: avatarUrl } = await response.json();
    return { id, login, name, avatarUrl: isHttpsUrl(avatarUrl) ? avatarUrl : undefined };
}

function isHttpsUrl(value) {
    return typeof value === 'string' && value.startsWith('https://');
}

async function findOrCreateUser({ id, login, name, avatarUrl }) {
    const existing = await usersRepository.findByGithubId(id);
    if (existing) {
        if (existing.avatarUrl !== avatarUrl) {
            await usersRepository.updateAvatarUrl(existing._id, avatarUrl);
        }
        return { ...existing, avatarUrl };
    }

    const username = usernameFromGithubLogin(login);
    for (let attempt = 1; attempt <= config.github.maxUsernameAttempts; attempt++) {
        const created = await usersRepository.createIfUsernameFree({
            username: withAttemptSuffix(username, attempt),
            displayName: name || login,
            githubId: id,
            avatarUrl,
            createdAt: new Date(),
        });
        if (created.success) {
            return created.value;
        }
    }
    return null;
}

function usernameFromGithubLogin(login) {
    const username = login.toLowerCase().slice(0, config.username.maxLength);
    return username.length >= config.username.minLength ? username : `${username}-gh`;
}

function withAttemptSuffix(username, attempt) {
    if (attempt === 1) {
        return username;
    }
    const suffix = `-${attempt}`;
    return username.slice(0, config.username.maxLength - suffix.length) + suffix;
}

function hashAppCode(appCode) {
    return crypto.createHash('sha256').update(appCode).digest('hex');
}

module.exports = {
    isValidAppPort,
    startGithubLogin,
    claimGithubLogin,
    completeGithubLogin,
    exchangeAppCode,
};
