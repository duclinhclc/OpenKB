import { serve } from '@hono/node-server';
import { createDb, initDatabase, loadPlugins, cleanExpiredSessions } from '@openkb/core';
import { createApp } from './app.js';
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

const port = parseInt(process.env.OPENKB_API_PORT || '4101', 10);
const dbPath = process.env.OPENKB_DB_PATH || './data/openkb.db';
const pluginsDir = process.env.OPENKB_PLUGINS_DIR || './plugins';

// Ensure data directory exists
await mkdir(dirname(dbPath), { recursive: true });

// Initialize database
const db = createDb(dbPath);
initDatabase(db);

// Clean expired sessions on startup
cleanExpiredSessions(db);

// Load plugins from plugins directory
await loadPlugins(pluginsDir);

// Create app with injected DB
const app = createApp(db);

// Start server
const server = serve({
  fetch: app.fetch,
  port,
});

console.log(`🚀 OpenKB API server running at:`);
console.log(`   - http://localhost:${port}`);
console.log(`   - http://127.0.0.1:${port}`);

// Graceful shutdown with connection draining
const shutdown = () => {
  console.log('\nShutting down gracefully...');
  server.close(() => {
    db.$client.close();
    console.log('All connections closed.');
    process.exit(0);
  });
  // Force shutdown after 10s
  setTimeout(() => {
    db.$client.close();
    console.error('Forced shutdown after timeout.');
    process.exit(1);
  }, 10_000);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
