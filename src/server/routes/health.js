import { Router } from 'express';
import { getDb } from '../db.js';

export const healthRouter = Router();

healthRouter.get('/', async (req, res) => {
    try {
        await getDb().command({ ping: 1 });
        res.json({ status: 'ok' });
    } catch {
        res.status(503).json({ status: 'error', db: 'unreachable' });
    }
});
