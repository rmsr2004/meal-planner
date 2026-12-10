const http = require('node:http');
const config = require('./config.js');
const database = require('./app/db/database.js');
const router = require('./app/router.js');

async function main() {
    try {
        await database.connect();
    } catch (error) {
        console.error(`Could not connect to MongoDB at ${config.mongoUrl}: ${error.message}`);
        process.exit(1);
    }

    const server = http.createServer(router).listen(config.port, () => {
        console.log(`Server running at http://localhost:${config.port}/`);
    });

    for (const signal of ['SIGINT', 'SIGTERM']) {
        process.on(signal, async () => {
            server.close();
            await database.close();
            process.exit(0);
        });
    }
}

main();
