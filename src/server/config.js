try {
    process.loadEnvFile();
} catch (err) {
    if (err.code !== 'ENOENT') {
        throw err;
    }
};

const nodeEnv = process.env.NODE_ENV ?? 'development';

export const config = {
    nodeEnv,
    port: Number(process.env.PORT ?? 3000),
    mongoUrl: process.env.MONGO_URL ?? 'mongodb://localhost:27017/meal-planner',
    jwtSecret: process.env.JWT_SECRET ?? (nodeEnv === 'production' ? undefined : 'dev-only-secret'),
};

if (!config.jwtSecret) {
    throw new Error('JWT_SECRET must be set in production');
}
