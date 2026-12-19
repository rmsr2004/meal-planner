const database = require('../../db/database.js');

function findByUserAndWeek(userId, weekStart) {
    return plans().findOne({ userId, weekStart });
}

async function setSlot(userId, weekStart, slot) {
    await plans().updateOne(
        { userId, weekStart },
        [{ $set: { slots: { $concatArrays: [otherSlots(slot), [slot]] } } }],
        { upsert: true },
    );
}

async function clearSlot(userId, weekStart, { day, meal }) {
    await plans().updateOne({ userId, weekStart }, { $pull: { slots: { day, meal } } });
}

async function removeRecipe(recipeId) {
    await plans().updateMany({ 'slots.recipeId': recipeId }, { $pull: { slots: { recipeId } } });
}

function otherSlots({ day, meal }) {
    return {
        $filter: {
            input: { $ifNull: ['$slots', []] },
            cond: { $not: { $and: [{ $eq: ['$$this.day', day] }, { $eq: ['$$this.meal', meal] }] } },
        },
    };
}

function plans() {
    return database.getDb().collection('plans');
}

module.exports = { findByUserAndWeek, setSlot, clearSlot, removeRecipe };
