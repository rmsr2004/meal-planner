import express from 'express';
import { healthRouter } from './routes/health.js';
import { notFound, errorHandler } from './middleware/error-handler.js';

export function createApp() {
    const app = express();

    app.use(express.json());

    app.use('/health', healthRouter);

    app.use(notFound);
    app.use(errorHandler);

    return app;
}
