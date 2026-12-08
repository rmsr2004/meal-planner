import { config } from './config.js';
import { connectDb, closeDb } from './db.js';
import { createApp } from './app.js';

try {
    await connectDb();
} catch (err) {
    console.error(`Could not connect to MongoDB at ${config.mongoUrl}:`, err.message);
    process.exit(1);
}

const server = createApp().listen(config.port, () => {
    console.log(`Meal Planner API listening on port ${config.port} (${config.nodeEnv})`);
});

async function shutdown(signal) {
    console.log(`${signal} received, shutting down`);
    server.close();
    await closeDb();
    process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
