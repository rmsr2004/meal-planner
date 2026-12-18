const database = require('../../db/database.js');

function findByUserAndWeek(userId, weekStart) {
    return shoppingLists().findOne({ userId, weekStart });
}

async function addBought(userId, weekStart, ingredient) {
    await shoppingLists().updateOne({ userId, weekStart }, { $addToSet: { bought: ingredient } }, { upsert: true });
}

async function removeBought(userId, weekStart, ingredient) {
    await shoppingLists().updateOne({ userId, weekStart }, { $pull: { bought: ingredient } });
}

async function removeBoughtExcept(userId, weekStart, ingredients) {
    await shoppingLists().updateOne({ userId, weekStart }, { $pull: { bought: { $nin: ingredients } } });
}

function shoppingLists() {
    return database.getDb().collection('shoppingLists');
}

module.exports = { findByUserAndWeek, addBought, removeBought, removeBoughtExcept };
