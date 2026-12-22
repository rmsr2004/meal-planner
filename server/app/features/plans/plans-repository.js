const database = require('../../db/database.js');

function findByUserAndWeek(userId, weekStart) {
    return plans().findOne({ userId, weekStart });
}

function findByRecipe(recipeId) {
    return plans().find({ 'slots.recipeId': recipeId }, { projection: { userId: 1, weekStart: 1 } }).toArray();
}

function countByRecipe(recipeIds) {
    return plans().aggregate([
        { $match: { 'slots.recipeId': { $in: recipeIds } } },
        { $project: { recipeId: { $setUnion: '$slots.recipeId' } } },
        { $unwind: '$recipeId' },
        { $match: { recipeId: { $in: recipeIds } } },
        { $group: { _id: '$recipeId', planCount: { $sum: 1 } } },
    ]).toArray();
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

async function moveSlot(userId, weekStart, from, to) {
    const movedSlot = {
        $switch: {
            branches: [
                { case: isSlot(from), then: { $mergeObjects: ['$$this', to] } },
                { case: isSlot(to), then: { $mergeObjects: ['$$this', from] } },
            ],
            default: '$$this',
        },
    };
    const { matchedCount } = await plans().updateOne(
        { userId, weekStart, slots: { $elemMatch: from } },
        [{ $set: { slots: { $map: { input: '$slots', in: movedSlot } } } }],
    );
    return matchedCount > 0;
}

async function removeRecipe(recipeId) {
    await plans().updateMany({ 'slots.recipeId': recipeId }, { $pull: { slots: { recipeId } } });
}

function otherSlots(slot) {
    return {
        $filter: {
            input: { $ifNull: ['$slots', []] },
            cond: { $not: isSlot(slot) },
        },
    };
}

function isSlot({ day, meal }) {
    return { $and: [{ $eq: ['$$this.day', day] }, { $eq: ['$$this.meal', meal] }] };
}

function plans() {
    return database.getDb().collection('plans');
}

module.exports = { findByUserAndWeek, findByRecipe, countByRecipe, setSlot, clearSlot, moveSlot, removeRecipe };
