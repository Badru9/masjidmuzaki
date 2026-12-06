import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { compress } from 'hono/compress';
import { secureHeaders } from 'hono/secure-headers';
import {
	authenticate, confirmPasswordReset, confirmVerification, fileTokenUser, issueFileToken, loginWithPassword,
	refreshSession, requestPasswordReset, requestVerification,
} from './auth.ts';
import { query } from './db.ts';
import { readFile as readStoredFile } from './files.ts';
import type { AuthInfo } from './model.ts';
import { rateLimit } from './ratelimit.ts';
import { createRecord, deleteRecord, fromDb, getRecord, listRecords, serialize, updateRecord } from './records.ts';
import { getCollection } from './registry.ts';
import './schema.ts';
import { HttpError, badRequest, forbidden, notFound } from './util.ts';

type Env = { Variables: { auth: AuthInfo | null } };

async function readIncoming(req: Request): Promise<{ body: Record<string, unknown>; files: Map<string, File[]> }> {
	const type = req.headers.get('content-type') || '';
	const files = new Map<string, File[]>();

	if (type.includes('multipart/form-data')) {
		const form = await req.formData();
		const body: Record<string, unknown> = {};

		for (const [key, value] of form.entries()) {
			if (typeof value !== 'string') {
				if (value.size > 0) files.set(key, [...(files.get(key) ?? []), value]);
				continue;
			}

			const prev = body[key];

			body[key] = prev === undefined ? value : Array.isArray(prev) ? [...prev, value] : [prev, value];
		}

		return { body, files };
	}

	const parsed = await req.json().catch(() => null);

	if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw badRequest('Isi permintaan tidak valid.');

	return { body: parsed as Record<string, unknown>, files };
}

const MIME: Record<string, string> = {
	'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
	'.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
	'.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
	'.woff2': 'font/woff2', '.map': 'application/json',
};

export function createApp(staticDir = path.resolve(process.cwd(), 'dist')) {
	const app = new Hono<Env>();

	app.use('*', secureHeaders({
		contentSecurityPolicy: {
			defaultSrc: ["'self'"],
			scriptSrc: ["'self'"],
			styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
			fontSrc: ["'self'", 'https://fonts.gstatic.com'],
			imgSrc: ["'self'", 'data:', 'https:'],
			frameSrc: ["'self'", 'https://www.youtube-nocookie.com'],
			connectSrc: ["'self'"],
			objectSrc: ["'none'"],
			baseUri: ["'self'"],
			formAction: ["'self'"],
			frameAncestors: ["'self'"],
		},
		xFrameOptions: 'SAMEORIGIN',
		crossOriginResourcePolicy: 'same-site',
	}));
	app.use('*', compress());

	app.onError((err, c) => {
		if (err instanceof HttpError) return c.json({ status: err.status, message: err.message, data: err.data }, err.status as 400);

		console.error('[server]', err);

		return c.json({ status: 500, message: 'Terjadi kesalahan di server.', data: {} }, 500);
	});

	// ---- API
	app.use('/api/*', async (c, next) => {
		c.header('Cache-Control', 'no-store');
		c.set('auth', await authenticate(c.req.header('authorization')));

		return next();
	});
	app.use('/api/*', rateLimit('api', 600, 60_000));
	app.use('/api/*', rateLimit('write', 120, 60_000, (c) => c.req.method !== 'GET'));
	app.use('/api/collections/users/auth-*', rateLimit('login', 15, 5 * 60_000));
	app.use('/api/collections/users/request-*', rateLimit('mail', 6, 15 * 60_000));
	app.use('/api/collections/users/confirm-*', rateLimit('confirm', 15, 15 * 60_000));
	app.use('/api/collections/users/records', rateLimit('signup', 10, 60 * 60_000, (c) => c.req.method === 'POST'));
	app.use('/api/collections/support_tickets/records', rateLimit('ticket', 10, 60 * 60_000, (c) => c.req.method === 'POST'));
	app.use('/api/*', bodyLimit({
		maxSize: 20 * 1024 * 1024,
		onError: (c) => c.json({ status: 413, message: 'Ukuran permintaan terlalu besar.', data: {} }, 413),
	}));

	app.get('/api/health', (c) => c.json({ ok: true }));

	const sessionResponse = (token: string, row: Record<string, unknown>) => ({ token, record: serialize(getCollection('users')!, row) });

	app.post('/api/collections/users/auth-with-password', async (c) => {
		const { body } = await readIncoming(c.req.raw);
		const { token, row } = await loginWithPassword(String(body.identity ?? body.email ?? ''), String(body.password ?? ''));

		return c.json(sessionResponse(token, row));
	});

	app.post('/api/collections/users/auth-refresh', async (c) => {
		const auth = c.get('auth');

		if (!auth) throw new HttpError(401, 'Sesi tidak valid. Silakan masuk lagi.');

		const { token, row } = await refreshSession(auth);

		return c.json(sessionResponse(token, row));
	});

	app.post('/api/collections/users/request-password-reset', async (c) => {
		const { body } = await readIncoming(c.req.raw);

		await requestPasswordReset(String(body.email ?? '')).catch((e) => console.error('[email]', e));

		return c.body(null, 204);
	});

	app.post('/api/collections/users/confirm-password-reset', async (c) => {
		const { body } = await readIncoming(c.req.raw);

		await confirmPasswordReset(String(body.token ?? ''), String(body.password ?? ''), String(body.passwordConfirm ?? ''));

		return c.body(null, 204);
	});

	app.post('/api/collections/users/request-verification', async (c) => {
		const { body } = await readIncoming(c.req.raw);

		await requestVerification(String(body.email ?? '')).catch((e) => console.error('[email]', e));

		return c.body(null, 204);
	});

	app.post('/api/collections/users/confirm-verification', async (c) => {
		const { body } = await readIncoming(c.req.raw);

		await confirmVerification(String(body.token ?? ''));

		return c.body(null, 204);
	});

	app.post('/api/files/token', async (c) => {
		const auth = c.get('auth');

		if (!auth) throw new HttpError(401, 'Silakan masuk terlebih dahulu.');

		return c.json({ token: await issueFileToken(auth) });
	});

	const collectionOr404 = (name: string) => {
		const col = getCollection(name);

		if (!col) throw notFound('Koleksi tidak ditemukan.');

		return col;
	};

	app.get('/api/collections/:name/records', async (c) => {
		const col = collectionOr404(c.req.param('name'));
		const q = c.req.query();

		return c.json(await listRecords(col, c.get('auth'), {
			page: Number(q.page), perPage: Number(q.perPage), sort: q.sort, filter: q.filter, fields: q.fields,
			skipTotal: q.skipTotal === '1' || q.skipTotal === 'true',
		}));
	});

	app.get('/api/collections/:name/records/:id', async (c) =>
		c.json(await getRecord(collectionOr404(c.req.param('name')), c.get('auth'), c.req.param('id'), c.req.query('fields'))));

	app.post('/api/collections/:name/records', async (c) =>
		c.json(await createRecord(collectionOr404(c.req.param('name')), c.get('auth'), await readIncoming(c.req.raw))));

	app.patch('/api/collections/:name/records/:id', async (c) =>
		c.json(await updateRecord(collectionOr404(c.req.param('name')), c.get('auth'), c.req.param('id'), await readIncoming(c.req.raw))));

	app.delete('/api/collections/:name/records/:id', async (c) => {
		await deleteRecord(collectionOr404(c.req.param('name')), c.get('auth'), c.req.param('id'));

		return c.body(null, 204);
	});

	// ---- berkas unggahan
	app.get('/api/files/:collection/:id/:filename', async (c) => {
		const col = collectionOr404(c.req.param('collection'));
		const id = c.req.param('id');
		const filename = c.req.param('filename');
		const base = col.fileSource ?? col.name;

		// Baris harus ada (untuk view publik: hanya yang memang tampil publik).
		const rows = await query(`SELECT * FROM \`${col.name}\` WHERE \`id\` = ? LIMIT 1`, [id]);
		const row = rows[0] ? fromDb(col, rows[0]) : null;

		if (!row) throw notFound();

		const field = col.fields.find((f) => {
			if (f.kind !== 'file') return false;

			const v = row[f.name];

			return Array.isArray(v) ? v.includes(filename) : v === filename;
		});

		if (!field) throw notFound();

		if (field.protectedFile) {
			const user = await fileTokenUser(c.req.query('token'));

			if (!user || (user.role !== 'admin' && row.owner !== user.id)) throw forbidden();
		}

		const stored = await readStoredFile(base, id, filename);

		if (!stored) throw notFound();

		const download = c.req.query('download') === '1';

		return c.body(new Uint8Array(stored.data), 200, {
			'Content-Type': stored.mime,
			'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${filename.replace(/"/g, '')}"`,
			'X-Content-Type-Options': 'nosniff',
			'Content-Security-Policy': "default-src 'none'; sandbox",
			'Cache-Control': field.protectedFile ? 'private, no-store' : 'public, max-age=3600',
		});
	});

	app.all('/api/*', (c) => c.json({ status: 404, message: 'Rute tidak ditemukan.', data: {} }, 404));

	// ---- aplikasi web (hasil build Vite)
	app.get('*', async (c) => {
		const rel = decodeURIComponent(c.req.path);

		// Tolak '..' dan berkas tersembunyi (.env, .htaccess, dan sejenisnya).
		if (rel.includes('..') || rel.includes('\0') || /(^|\/)\./.test(rel)) return c.text('Tidak ditemukan', 404);

		let file = path.join(staticDir, rel);

		try {
			if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
			await stat(file);
		} catch {
			// Alamat tanpa berkas (misalnya /member/profil-usaha) dijawab oleh aplikasi.
			if (path.extname(rel)) return c.text('Tidak ditemukan', 404);
			file = path.join(staticDir, 'index.html');
		}

		const body = await readFile(file).catch(() => null);

		if (!body) return c.text('Aplikasi belum dibuild. Jalankan: npm run build', 404);

		const ext = path.extname(file);

		return c.body(new Uint8Array(body), 200, {
			'Content-Type': MIME[ext] ?? 'application/octet-stream',
			'Cache-Control': rel.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : ext === '.html' ? 'no-cache' : 'public, max-age=3600',
		});
	});

	return app;
}
