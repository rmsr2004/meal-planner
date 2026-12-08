import { MongoClient } from 'mongodb';
import { config } from './config.js';

const client = new MongoClient(config.mongoUrl, { serverSelectionTimeoutMS: 5000 });
let db;

export async function connectDb() {
    await client.connect();
    db = client.db();
    await ensureIndexes(db);
    return db;
}

export function getDb() {
    if (!db) throw new Error('Database not connected: call connectDb() first');
    return db;
}

export async function closeDb() {
    await client.close();
}

async function ensureIndexes(db) {
    await Promise.all([
        db.collection('users').createIndex({ username: 1 }, { unique: true }),
        db.collection('recipes').createIndex({ authorId: 1 }),
        db.collection('recipes').createIndex({ title: 'text', 'ingredients.name': 'text' }),
        db.collection('plans').createIndex({ userId: 1, weekStart: 1 }, { unique: true }),
    ]);
}
