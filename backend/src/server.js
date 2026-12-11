
import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { initSocket } from './sockets/socketManager.js';
import { ensureSeedData } from './utils/seedAdmin.js';

async function startServer() {
    await connectDB();
    await ensureSeedData();

    const server = http.createServer(app);

    initSocket(server);

    const PORT = process.env.PORT || env.port || 5000;

    server.listen(PORT, '0.0.0.0', () => {
        console.log(`[Server] CargoFlow API listening on port ${PORT}`);
    });
}

startServer().catch((err) => {
    console.error('[Server] Failed to start:', err);
    process.exit(1);
});
