const database = require('../../db/database.js');

async function create(githubLogin) {
    await githubLogins().insertOne(githubLogin);
}

function claimByStateCreatedAfter(state, oldestCreatedAt) {
    return githubLogins().findOneAndUpdate(
        { state, claimed: { $ne: true }, createdAt: { $gt: oldestCreatedAt } },
        { $set: { claimed: true } },
    );
}

async function attachAppCode(id, appCodeHash, userId) {
    await githubLogins().updateOne({ _id: id }, { $set: { appCodeHash, userId } });
}

function takeByAppCodeHashCreatedAfter(appCodeHash, oldestCreatedAt) {
    return githubLogins().findOneAndDelete({ appCodeHash, createdAt: { $gt: oldestCreatedAt } });
}

function githubLogins() {
    return database.getDb().collection('githubLogins');
}

module.exports = { create, claimByStateCreatedAfter, attachAppCode, takeByAppCodeHashCreatedAfter };
