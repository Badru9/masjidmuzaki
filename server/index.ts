import { serve } from '@hono/node-server';
import { createApp } from './app.ts';
import { closePool } from './db.ts';
import { assertEnv, env } from './env.ts';
import { ensureFirstAdmin, migrate } from './migrate.ts';

assertEnv();
await migrate();
await ensureFirstAdmin();

const server = serve({ fetch: createApp().fetch, port: env.port }, (info) => {
	console.log(`Server berjalan di http://localhost:${info.port}`);
});

const shutdown = async () => {
	server.close();
	await closePool();
	process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
