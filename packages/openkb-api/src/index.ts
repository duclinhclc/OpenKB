import { serve } from '@hono/node-server';
import { createDb, initDatabase } from '@openkb/core';
import { createApp } from './app.js';
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

const port = parseInt(process.env.OPENKB_API_PORT || '4101', 10);
const dbPath = process.env.OPENKB_DB_PATH || './data/openkb.db';

// Ensure data directory exists
await mkdir(dirname(dbPath), { recursive: true });

// Initialize database
const db = createDb(dbPath);
initDatabase(db);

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

// Graceful shutdown
const shutdown = () => {
  console.log('\n🛑 Shutting down gracefully...');
  // DB will be closed automatically on process exit
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
