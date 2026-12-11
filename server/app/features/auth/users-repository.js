const database = require('../../db/database.js');
const errors = require('../../shared/errors.js');
const { success, failure } = require('../../shared/result.js');

const DUPLICATE_KEY_ERROR = 11000;

function findById(id) {
    return users().findOne({ _id: id });
}

function findByUsername(username) {
    return users().findOne({ username });
}

function findByGithubId(githubId) {
    return users().findOne({ githubId });
}

async function createIfUsernameFree(user) {
    try {
        const { insertedId } = await users().insertOne(user);
        return success({ ...user, _id: insertedId });
    } catch (error) {
        if (error.code === DUPLICATE_KEY_ERROR) {
            return failure(errors.USERNAME_TAKEN);
        }
        throw error;
    }
}

async function updateAvatarUrl(id, avatarUrl) {
    await users().updateOne({ _id: id }, { $set: { avatarUrl } });
}

function users() {
    return database.getDb().collection('users');
}

module.exports = { findById, findByUsername, findByGithubId, createIfUsernameFree, updateAvatarUrl };
