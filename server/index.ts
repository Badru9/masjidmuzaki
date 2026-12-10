import { serve } from '@hono/node-server';
import { createApp } from './app.ts';
import { closePool } from './db.ts';
import { assertEnv, env } from './env.ts';
import { ensureFirstAdmin, migrate } from './migrate.ts';
import { seedInitialData } from './seed.ts';

// Tanpa top-level await: loader Node.js Hostinger memuat bundle lewat require(),
// yang gagal (ERR_REQUIRE_ASYNC_MODULE) pada modul ESM dengan top-level await.
async function main() {
	assertEnv();
	await migrate();
	await ensureFirstAdmin();
	await seedInitialData().catch((err) => console.error('[seed] gagal, server tetap berjalan:', err));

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
}

main().catch((err) => {
	console.error('Server gagal start:', err);
	process.exit(1);
});
