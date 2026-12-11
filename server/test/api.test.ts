import './setup.ts';
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { createApp } from '../app.ts';
import { signToken } from '../auth.ts';
import { closePool, exec, query } from '../db.ts';
import { migrate } from '../migrate.ts';
import { fromDb } from '../records.ts';
import { mustCollection } from '../registry.ts';

const app = createApp('/nonexistent');

interface Res { status: number; json: any; headers: Headers; buf: ArrayBuffer }

async function api(method: string, path: string, opts: { token?: string; json?: unknown; form?: FormData } = {}): Promise<Res> {
	const headers: Record<string, string> = {};

	if (opts.token) headers.Authorization = opts.token;
	if (opts.json !== undefined) headers['Content-Type'] = 'application/json';

	const res = await app.request(path, {
		method,
		headers,
		body: opts.form ?? (opts.json !== undefined ? JSON.stringify(opts.json) : undefined),
	});
	const buf = await res.arrayBuffer();
	let json: any = null;

	try { json = JSON.parse(new TextDecoder().decode(buf)); } catch { /* bukan JSON */ }

	return { status: res.status, json, headers: res.headers, buf };
}

const PW = 'kata-sandi-uji-1';
let n = 0;

async function signup(extra: Record<string, unknown> = {}) {
	const email = `peserta${++n}@example.test`;
	const created = await api('POST', '/api/collections/users/records', { json: { email, password: PW, passwordConfirm: PW, name: `Peserta ${n}`, ...extra } });

	assert.equal(created.status, 200, JSON.stringify(created.json));

	const login = await api('POST', '/api/collections/users/auth-with-password', { json: { identity: email, password: PW } });

	assert.equal(login.status, 200);

	return { id: created.json.id as string, email, token: login.json.token as string };
}

async function makeAdmin() {
	const u = await signup();

	await exec("UPDATE `users` SET `role` = 'admin' WHERE `id` = ?", [u.id]);

	return u;
}

async function resetDb() {
	const objs = await query<{ TABLE_NAME: string; TABLE_TYPE: string }>('SELECT TABLE_NAME, TABLE_TYPE FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()');

	await exec('SET FOREIGN_KEY_CHECKS = 0');
	for (const o of objs) await exec(`DROP ${o.TABLE_TYPE === 'VIEW' ? 'VIEW' : 'TABLE'} \`${o.TABLE_NAME}\``);
	await exec('SET FOREIGN_KEY_CHECKS = 1');
}

before(async () => {
	await resetDb();
	await migrate();
});
after(closePool);

const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);

describe('akun', () => {
	test('daftar: peran dipaksa peserta, tahap usaha dan level awal diisi server', async () => {
		const u = await signup({ business_condition: 'sudah_berjualan' });
		const me = await api('GET', `/api/collections/users/records/${u.id}`, { token: u.token });

		assert.equal(me.json.role, 'participant');
		assert.equal(me.json.participant_status, 'pending');
		assert.equal(me.json.business_stage, 'cari_duit');
		assert.equal(me.json.verified, false);
		assert.equal(me.json.password_hash, undefined);
		assert.equal(me.json.password, undefined);

		const lp = await api('GET', '/api/collections/level_progress/records', { token: u.token });

		assert.equal(lp.json.items.length, 1);
		assert.equal(lp.json.items[0].current_level, 1);
	});

	test('pendaftaran publik ditutup: pengunjung ditolak, admin tetap bisa membuat akun', async () => {
		const { env } = await import('../env.ts');
		const admin = await makeAdmin();

		env.publicSignup = false;

		try {
			const body = { password: PW, passwordConfirm: PW };
			const anon = await api('POST', '/api/collections/users/records', { json: { email: 'tutup@example.test', ...body } });

			assert.equal(anon.status, 403);

			const made = await api('POST', '/api/collections/users/records', { token: admin.token, json: { email: 'dibuat-admin@example.test', ...body } });

			assert.equal(made.status, 200, JSON.stringify(made.json));

			const login = await api('POST', '/api/collections/users/auth-with-password', { json: { identity: 'dibuat-admin@example.test', password: PW } });

			assert.equal(login.status, 200);
			assert.equal(made.json.verified, false);

			const vouched = await api('POST', '/api/collections/users/records', { token: admin.token, json: { email: 'terverifikasi@example.test', verified: true, ...body } });

			assert.equal(vouched.status, 200, JSON.stringify(vouched.json));
			assert.equal(vouched.json.verified, true);
		} finally {
			env.publicSignup = true;
		}
	});

	test('tidak bisa mendaftar sebagai admin atau mengisi verified', async () => {
		const bad = await api('POST', '/api/collections/users/records', { json: { email: 'x@example.test', password: PW, passwordConfirm: PW, role: 'admin' } });

		assert.equal(bad.status, 403);

		const v = await api('POST', '/api/collections/users/records', { json: { email: 'v@example.test', password: PW, passwordConfirm: PW, verified: true } });

		assert.equal(v.status, 200);
		assert.equal(v.json.verified, false);
	});

	test('email ganda memberi galat validation_not_unique', async () => {
		const u = await signup();
		const dup = await api('POST', '/api/collections/users/records', { json: { email: u.email.toUpperCase(), password: PW, passwordConfirm: PW } });

		assert.equal(dup.status, 400);
		assert.equal(dup.json.data.email.code, 'validation_not_unique');
	});

	test('kata sandi lemah atau tidak cocok ditolak', async () => {
		const short = await api('POST', '/api/collections/users/records', { json: { email: 'a1@example.test', password: 'pendek', passwordConfirm: 'pendek' } });

		assert.equal(short.status, 400);

		const mismatch = await api('POST', '/api/collections/users/records', { json: { email: 'a2@example.test', password: PW, passwordConfirm: PW + 'x' } });

		assert.equal(mismatch.status, 400);
	});

	test('login salah ditolak dengan pesan yang sama untuk email tak dikenal', async () => {
		const u = await signup();
		const wrong = await api('POST', '/api/collections/users/auth-with-password', { json: { identity: u.email, password: 'salah-salah' } });
		const unknown = await api('POST', '/api/collections/users/auth-with-password', { json: { identity: 'tidak-ada@example.test', password: 'salah-salah' } });

		assert.equal(wrong.status, 400);
		assert.equal(unknown.status, 400);
		assert.equal(wrong.json.message, unknown.json.message);
	});

	test('token palsu, rusak, atau kedaluwarsa tidak memberi akses', async () => {
		const res = await api('GET', '/api/collections/businesses/records', { token: 'bukan.token.sah' });

		assert.equal(res.json.items.length, 0);

		const refresh = await api('POST', '/api/collections/users/auth-refresh', { token: 'x' });

		assert.equal(refresh.status, 401);
	});

	test('pengguna tidak bisa menaikkan perannya sendiri', async () => {
		const u = await signup();
		const res = await api('PATCH', `/api/collections/users/records/${u.id}`, { token: u.token, json: { role: 'admin' } });

		assert.equal(res.status, 403);

		const ok = await api('PATCH', `/api/collections/users/records/${u.id}`, { token: u.token, json: { name: 'Nama Baru' } });

		assert.equal(ok.status, 200);
		assert.equal(ok.json.name, 'Nama Baru');
	});

	test('pengguna tidak bisa membaca atau mengubah pengguna lain', async () => {
		const a = await signup();
		const b = await signup();
		const list = await api('GET', '/api/collections/users/records', { token: a.token });

		assert.deepEqual(list.json.items.map((i: any) => i.id), [a.id]);
		assert.equal((await api('GET', `/api/collections/users/records/${b.id}`, { token: a.token })).status, 404);
		assert.equal((await api('PATCH', `/api/collections/users/records/${b.id}`, { token: a.token, json: { name: 'x' } })).status, 404);
	});

	test('ganti kata sandi butuh kata sandi lama dan mencabut token lama', async () => {
		const u = await signup();
		const without = await api('PATCH', `/api/collections/users/records/${u.id}`, { token: u.token, json: { password: 'sandi-baru-123', passwordConfirm: 'sandi-baru-123' } });

		assert.equal(without.status, 400);

		const ok = await api('PATCH', `/api/collections/users/records/${u.id}`, { token: u.token, json: { password: 'sandi-baru-123', passwordConfirm: 'sandi-baru-123', oldPassword: PW } });

		assert.equal(ok.status, 200);
		assert.equal((await api('POST', '/api/collections/users/auth-refresh', { token: u.token })).status, 401);
		assert.equal((await api('POST', '/api/collections/users/auth-with-password', { json: { identity: u.email, password: 'sandi-baru-123' } })).status, 200);
	});

	test('reset kata sandi: tautan sekali pakai', async () => {
		const u = await signup();
		const [row] = await query('SELECT * FROM `users` WHERE `id` = ?', [u.id]);
		const token = await signToken(fromDb(mustCollection('users'), row!), 'reset');

		assert.equal((await api('POST', '/api/collections/users/request-password-reset', { json: { email: 'tidak-ada@example.test' } })).status, 204);

		const done = await api('POST', '/api/collections/users/confirm-password-reset', { json: { token, password: 'reset-sandi-123', passwordConfirm: 'reset-sandi-123' } });

		assert.equal(done.status, 204);
		assert.equal((await api('POST', '/api/collections/users/auth-with-password', { json: { identity: u.email, password: 'reset-sandi-123' } })).status, 200);

		const again = await api('POST', '/api/collections/users/confirm-password-reset', { json: { token, password: 'lain-lain-123', passwordConfirm: 'lain-lain-123' } });

		assert.equal(again.status, 400);
	});

	test('verifikasi email', async () => {
		const u = await signup();
		const [row] = await query('SELECT * FROM `users` WHERE `id` = ?', [u.id]);
		const token = await signToken(fromDb(mustCollection('users'), row!), 'verify');

		assert.equal((await api('POST', '/api/collections/users/confirm-verification', { json: { token } })).status, 204);
		assert.equal((await api('GET', `/api/collections/users/records/${u.id}`, { token: u.token })).json.verified, true);
		assert.equal((await api('POST', '/api/collections/users/confirm-verification', { json: { token: 'ngawur' } })).status, 400);
	});
});

describe('isolasi data', () => {
	test('peserta hanya melihat usaha dan katalog miliknya; admin melihat semua', async () => {
		const a = await signup();
		const b = await signup();
		const admin = await makeAdmin();

		const biz = await api('POST', '/api/collections/businesses/records', { token: a.token, json: { owner: a.id, name: 'Usaha A', slug: 'usaha-a' } });

		assert.equal(biz.status, 200, JSON.stringify(biz.json));

		await api('POST', '/api/collections/catalog/records', { token: a.token, json: { owner: a.id, sku: 'A1', name: 'Produk A', price: 1000, product_status: 'active' } });

		assert.equal((await api('GET', '/api/collections/businesses/records', { token: b.token })).json.items.length, 0);
		assert.equal((await api('GET', '/api/collections/catalog/records', { token: b.token })).json.items.length, 0);
		assert.equal((await api('GET', `/api/collections/businesses/records/${biz.json.id}`, { token: b.token })).status, 404);
		assert.equal((await api('GET', '/api/collections/businesses/records')).json.items.length, 0);
		assert.equal((await api('GET', '/api/collections/businesses/records', { token: admin.token })).json.items.length, 1);

		// B tidak bisa mengubah, menghapus, atau membuat atas nama A
		assert.equal((await api('PATCH', `/api/collections/businesses/records/${biz.json.id}`, { token: b.token, json: { name: 'Dibajak' } })).status, 404);
		assert.equal((await api('DELETE', `/api/collections/businesses/records/${biz.json.id}`, { token: b.token })).status, 404);
		assert.equal((await api('POST', '/api/collections/catalog/records', { token: b.token, json: { owner: a.id, sku: 'X', name: 'Palsu' } })).status, 403);
	});

	test('filter dari klien tidak bisa melewati cakupan baca', async () => {
		const a = await signup();
		const b = await signup();

		await api('POST', '/api/collections/worksheets/records', { token: a.token, json: { owner: a.id, module: 'm1', status: 'draft' } });

		const leak = await api('GET', `/api/collections/worksheets/records?filter=${encodeURIComponent(`owner = '${a.id}' || owner != '${a.id}'`)}`, { token: b.token });

		assert.equal(leak.json.items.length, 0);
	});

	test('filter tidak valid atau berbahaya menjadi 400, bukan galat SQL', async () => {
		const u = await signup();

		for (const f of ["owner = 'x'; DROP TABLE users", 'password_hash != ""', "owner ~~ 'x'", "(((", "owner = 'x' UNION SELECT 1"]) {
			const res = await api('GET', `/api/collections/catalog/records?filter=${encodeURIComponent(f)}`, { token: u.token });

			assert.equal(res.status, 400, f);
		}

		assert.equal((await api('GET', '/api/collections/users/records', { token: u.token })).status, 200);
		assert.equal((await api('GET', '/api/collections/files/records', { token: u.token })).status, 404);
	});

	test('pemilik tidak bisa memindahkan baris ke pengguna lain', async () => {
		const a = await signup();
		const b = await signup();
		const ws = await api('POST', '/api/collections/worksheets/records', { token: a.token, json: { owner: a.id, module: 'm2' } });
		const move = await api('PATCH', `/api/collections/worksheets/records/${ws.json.id}`, { token: a.token, json: { owner: b.id } });

		assert.equal(move.status, 403);
	});
});

describe('usaha dan publikasi', () => {
	test('peserta tidak bisa menerbitkan sendiri; admin menyetujui; data publik mengikuti persetujuan', async () => {
		const a = await signup();
		const admin = await makeAdmin();
		const biz = await api('POST', '/api/collections/businesses/records', {
			token: a.token,
			json: { owner: a.id, name: 'Kopi Jamaah', slug: 'kopi-jamaah', whatsapp: '6281200001111', maps_url: 'https://maps.google.com/x', public_address: 'Jl. Rahasia 1', consent_directory: true, consent_whatsapp: false, consent_maps: true, consent_address: false },
		});

		assert.equal(biz.status, 200, JSON.stringify(biz.json));

		await api('POST', '/api/collections/catalog/records', { token: a.token, json: { owner: a.id, sku: 'K1', name: 'Kopi', price: 20000, stock: 3, product_status: 'active' } });

		const self = await api('PATCH', `/api/collections/businesses/records/${biz.json.id}`, { token: a.token, json: { website_status: 'published' } });

		assert.equal(self.status, 403);
		assert.equal((await api('PATCH', `/api/collections/businesses/records/${biz.json.id}`, { token: a.token, json: { publication_status: 'approved' } })).status, 403);
		assert.equal((await api('PATCH', `/api/collections/businesses/records/${biz.json.id}`, { token: a.token, json: { publication_status: 'submitted' } })).status, 200);
		assert.equal((await api('GET', '/api/collections/public_business_profiles/records')).json.items.length, 0);

		await api('PATCH', `/api/collections/businesses/records/${biz.json.id}`, { token: admin.token, json: { website_status: 'published', publication_status: 'approved' } });

		const pub = await api('GET', '/api/collections/public_business_profiles/records');

		assert.equal(pub.json.items.length, 1);

		const p = pub.json.items[0];

		assert.equal(p.slug, 'kopi-jamaah');
		assert.equal(p.whatsapp, '', 'nomor disembunyikan tanpa persetujuan');
		assert.equal(p.public_address, '', 'alamat disembunyikan tanpa persetujuan');
		assert.equal(p.maps_url, 'https://maps.google.com/x');
		assert.equal(p.owner, undefined, 'tidak membocorkan pemilik');

		const items = await api('GET', `/api/collections/public_catalog/records?filter=${encodeURIComponent(`public_business_profile_id = '${p.id}' && status = 'active'`)}`);

		assert.equal(items.json.items.length, 1);
		assert.equal(items.json.items[0].out_of_stock, false);
		assert.equal(items.json.items[0].owner, undefined);

		// mencabut persetujuan direktori langsung menyembunyikan usaha dan produknya
		await api('PATCH', `/api/collections/businesses/records/${biz.json.id}`, { token: a.token, json: { consent_directory: false } });
		assert.equal((await api('GET', '/api/collections/public_business_profiles/records')).json.items.length, 0);
		assert.equal((await api('GET', '/api/collections/public_catalog/records')).json.items.length, 0);

		// tampilan publik tidak bisa ditulis
		assert.equal((await api('POST', '/api/collections/public_catalog/records', { token: admin.token, json: { name: 'x' } })).status, 404);
	});

	test('tautan harus https dan sesuai platform; alamat reserved ditolak', async () => {
		const u = await signup();
		const mk = (slug: string, extra: Record<string, unknown>) => api('POST', '/api/collections/businesses/records', { token: u.token, json: { owner: u.id, name: 'x', slug, ...extra } });

		assert.equal((await mk('s1', { maps_url: 'javascript:alert(1)' })).status, 400);
		assert.equal((await mk('s2', { maps_url: 'http://maps.google.com/x' })).status, 400);
		assert.equal((await mk('s3', { instagram: 'https://evil.example.com/instagram.com' })).status, 400);
		assert.equal((await mk('s4', { shopee_url: 'https://shopee.co.id.evil.com/x' })).status, 400);
		assert.equal((await mk('admin', {})).status, 400);
		assert.equal((await mk('Slug Salah', {})).status, 400);
		assert.equal((await mk('s5', { instagram: 'https://www.instagram.com/akun' })).status, 200);
	});

	test('slug unik dan satu usaha per peserta', async () => {
		const a = await signup();
		const b = await signup();

		await api('POST', '/api/collections/businesses/records', { token: a.token, json: { owner: a.id, name: 'A', slug: 'sama' } });

		const dup = await api('POST', '/api/collections/businesses/records', { token: b.token, json: { owner: b.id, name: 'B', slug: 'sama' } });

		assert.equal(dup.status, 400);
		assert.equal(dup.json.data.slug.code, 'validation_not_unique');
		assert.equal((await api('POST', '/api/collections/businesses/records', { token: a.token, json: { owner: a.id, name: 'A2', slug: 'a-dua' } })).status, 400);
	});
});

describe('tugas belajar', () => {
	test('peserta tidak bisa menyetujui sendiri atau melompati status', async () => {
		const u = await signup();
		const admin = await makeAdmin();
		const sub = await api('POST', '/api/collections/lesson_submissions/records', { token: u.token, json: { owner: u.id, module: 'finance', lesson: 'tugas-akhir', worksheet: 'draf' } });

		assert.equal(sub.status, 200, JSON.stringify(sub.json));
		assert.equal(sub.json.status, 'in_progress');
		assert.equal((await api('PATCH', `/api/collections/lesson_submissions/records/${sub.json.id}`, { token: u.token, json: { status: 'approved' } })).status, 400);
		assert.equal((await api('POST', '/api/collections/lesson_submissions/records', { token: u.token, json: { owner: u.id, module: 'finance', lesson: 'l2', status: 'approved' } })).status, 400);

		const sent = await api('PATCH', `/api/collections/lesson_submissions/records/${sub.json.id}`, { token: u.token, json: { status: 'awaiting_review' } });

		assert.equal(sent.status, 200);

		// setelah dikirim, isi tidak bisa diubah peserta
		const edit = await api('PATCH', `/api/collections/lesson_submissions/records/${sub.json.id}`, { token: u.token, json: { worksheet: 'diubah diam-diam' } });

		assert.equal(edit.json.worksheet, 'draf');
		assert.equal((await api('DELETE', `/api/collections/lesson_submissions/records/${sub.json.id}`, { token: u.token })).status, 400);

		const ok = await api('PATCH', `/api/collections/lesson_submissions/records/${sub.json.id}`, { token: admin.token, json: { status: 'approved', admin_note: 'bagus' } });

		assert.equal(ok.json.status, 'approved');
		// setelah disetujui: tidak bisa dikembalikan ke draf, dan catatan admin tidak bisa dipalsukan
		assert.equal((await api('PATCH', `/api/collections/lesson_submissions/records/${sub.json.id}`, { token: u.token, json: { status: 'in_progress' } })).status, 400);
		assert.equal((await api('PATCH', `/api/collections/lesson_submissions/records/${sub.json.id}`, { token: u.token, json: { admin_note: 'palsu' } })).json.admin_note, 'bagus');
	});

	test('data keuangan produk: hanya untuk produk milik sendiri', async () => {
		const a = await signup();
		const b = await signup();
		const prod = await api('POST', '/api/collections/catalog/records', { token: a.token, json: { owner: a.id, sku: 'P1', name: 'P' } });
		const steal = await api('POST', '/api/collections/product_finance/records', { token: b.token, json: { owner: b.id, product_id: prod.json.id, cost_price: 1 } });

		assert.equal(steal.status, 400);

		const own = await api('POST', '/api/collections/product_finance/records', { token: a.token, json: { owner: b.id, product_id: prod.json.id, cost_price: 5 } });

		assert.equal(own.status, 200);
		assert.equal(own.json.owner, a.id, 'pemilik ditetapkan server');
		assert.equal((await api('GET', '/api/collections/product_finance/records', { token: b.token })).json.items.length, 0);
	});
});

describe('event', () => {
	async function makeEvent(admin: { id: string; token: string }, slug: string, capacity: number, status = 'published') {
		const r = await api('POST', '/api/collections/events/records', { token: admin.token, json: { owner: admin.id, name: slug, slug, status, capacity } });

		assert.equal(r.status, 200, JSON.stringify(r.json));

		return r.json.id as string;
	}

	test('event draf tidak tampil publik; peserta tidak bisa membuat event', async () => {
		const admin = await makeAdmin();
		const u = await signup();

		await makeEvent(admin, 'draf-1', 5, 'draft');
		await makeEvent(admin, 'terbit-1', 5);

		const list = await api('GET', '/api/collections/events/records');

		assert.deepEqual(list.json.items.map((e: any) => e.slug), ['terbit-1']);
		assert.equal((await api('POST', '/api/collections/events/records', { token: u.token, json: { owner: u.id, name: 'x', slug: 'x' } })).status, 403);
	});

	test('kuota penuh menjadi daftar tunggu dan jumlah terdaftar tersinkron', async () => {
		const admin = await makeAdmin();
		const evId = await makeEvent(admin, 'kuota-2', 2);
		const users = [await signup(), await signup(), await signup()];
		const statuses: string[] = [];

		for (const u of users) {
			const r = await api('POST', '/api/collections/event_registrations/records', { token: u.token, json: { owner: u.id, event: evId, status: 'completed' } });

			statuses.push(r.json.status);
		}

		assert.deepEqual(statuses, ['registered', 'registered', 'waitlist']);

		const ev = await api('GET', `/api/collections/events/records/${evId}`);

		assert.equal(ev.json.registered_count, 2);
		assert.equal((await api('POST', '/api/collections/event_registrations/records', { token: users[0]!.token, json: { owner: users[0]!.id, event: evId } })).status, 400, 'tidak bisa daftar dua kali');
	});

	test('peserta tidak bisa menyetujui bukti sendiri (celah di versi lama)', async () => {
		const admin = await makeAdmin();
		const evId = await makeEvent(admin, 'bukti-1', 10);
		const u = await signup();
		const reg = await api('POST', '/api/collections/event_registrations/records', { token: u.token, json: { owner: u.id, event: evId } });
		const hack = await api('PATCH', `/api/collections/event_registrations/records/${reg.json.id}`, { token: u.token, json: { evidence_status: 'approved', status: 'checked_in', admin_note: 'palsu' } });

		assert.equal(hack.json.evidence_status, 'not_submitted');
		assert.equal(hack.json.status, 'registered');
		assert.equal(hack.json.admin_note, '');

		const cancel = await api('PATCH', `/api/collections/event_registrations/records/${reg.json.id}`, { token: u.token, json: { status: 'cancelled' } });

		assert.equal(cancel.json.status, 'cancelled');
	});

	test('bukti terunggah menjadi pending, admin menyetujui, status menjadi completed', async () => {
		const admin = await makeAdmin();
		const evId = await makeEvent(admin, 'bukti-2', 10);
		const u = await signup();
		const reg = await api('POST', '/api/collections/event_registrations/records', { token: u.token, json: { owner: u.id, event: evId } });
		const form = new FormData();

		form.append('evidence', new File([PNG as BlobPart], 'bukti.png', { type: 'image/png' }));

		const up = await api('PATCH', `/api/collections/event_registrations/records/${reg.json.id}`, { token: u.token, form });

		assert.equal(up.status, 200, JSON.stringify(up.json));
		assert.equal(up.json.evidence_status, 'pending');
		assert.match(up.json.evidence, /^bukti_[0-9a-f]{10}\.png$/);

		const ok = await api('PATCH', `/api/collections/event_registrations/records/${reg.json.id}`, { token: admin.token, json: { evidence_status: 'approved' } });

		assert.equal(ok.status, 200);

		const after = await api('GET', `/api/collections/event_registrations/records/${reg.json.id}`, { token: u.token });

		assert.equal(after.json.status, 'completed');
	});
});

describe('berkas', () => {
	test('bukti terproteksi: perlu token berkas milik pemilik atau admin', async () => {
		const admin = await makeAdmin();
		const owner = await signup();
		const other = await signup();
		const form = new FormData();

		form.append('owner', owner.id);
		form.append('module', 'finance');
		form.append('lesson', 'l1');
		form.append('evidence', new File([PNG as BlobPart], 'foto.png', { type: 'image/png' }));

		const sub = await api('POST', '/api/collections/lesson_submissions/records', { token: owner.token, form });

		assert.equal(sub.status, 200, JSON.stringify(sub.json));

		const url = `/api/files/lesson_submissions/${sub.json.id}/${sub.json.evidence}`;

		assert.equal((await api('GET', url)).status, 403, 'tanpa token');

		const tok = (t: string) => api('POST', '/api/files/token', { token: t }).then((r) => r.json.token as string);

		assert.equal((await api('GET', `${url}?token=${await tok(other.token)}`)).status, 403, 'pengguna lain');
		assert.equal((await api('GET', `${url}?token=bukan-token`)).status, 403);

		const ok = await api('GET', `${url}?token=${await tok(owner.token)}`);

		assert.equal(ok.status, 200);
		assert.equal(ok.headers.get('content-type'), 'image/png');
		assert.equal(ok.headers.get('x-content-type-options'), 'nosniff');
		assert.match(ok.headers.get('cache-control') ?? '', /no-store/);
		assert.equal((await api('GET', `${url}?token=${await tok(admin.token)}`)).status, 200);
	});

	test('isi berkas diperiksa, bukan nama atau jenis yang diklaim', async () => {
		const u = await signup();
		const biz = await api('POST', '/api/collections/businesses/records', { token: u.token, json: { owner: u.id, name: 'x', slug: 'berkas-1' } });
		const send = (bytes: Uint8Array, name: string, type: string) => {
			const form = new FormData();

			form.append('logo', new File([bytes as BlobPart], name, { type }));

			return api('PATCH', `/api/collections/businesses/records/${biz.json.id}`, { token: u.token, form });
		};

		assert.equal((await send(new TextEncoder().encode('<script>alert(1)</script>'), 'logo.png', 'image/png')).status, 400);
		assert.equal((await send(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"/>'), 'logo.svg', 'image/svg+xml')).status, 400);
		assert.equal((await send(new Uint8Array(6 * 1024 * 1024), 'besar.png', 'image/png')).status, 400);

		const ok = await send(PNG, '../../etc/passwd.png', 'image/png');

		assert.equal(ok.status, 200);
		assert.ok(!ok.json.logo.includes('/') && !ok.json.logo.includes('..'));
		assert.equal((await api('GET', `/api/files/businesses/${biz.json.id}/${ok.json.logo}`)).status, 200, 'gambar logo bersifat publik');
	});

	test('mengganti berkas menghapus yang lama; menghapus record menghapus berkasnya', async () => {
		const u = await signup();
		const biz = await api('POST', '/api/collections/businesses/records', { token: u.token, json: { owner: u.id, name: 'x', slug: 'berkas-2' } });
		const put = async () => {
			const form = new FormData();

			form.append('cover', new File([PNG as BlobPart], 'c.png', { type: 'image/png' }));

			return (await api('PATCH', `/api/collections/businesses/records/${biz.json.id}`, { token: u.token, form })).json.cover as string;
		};
		const first = await put();
		const second = await put();

		assert.notEqual(first, second);
		assert.equal((await api('GET', `/api/files/businesses/${biz.json.id}/${first}`)).status, 404);
		assert.equal((await api('GET', `/api/files/businesses/${biz.json.id}/${second}`)).status, 200);

		await api('DELETE', `/api/collections/businesses/records/${biz.json.id}`, { token: u.token });

		const [left] = await query<{ n: number }>('SELECT COUNT(*) AS n FROM `files` WHERE `record_id` = ?', [biz.json.id]);

		assert.equal(Number(left!.n), 0);
	});
});

describe('tiket bantuan dan level', () => {
	test('tamu bisa mengirim tiket tetapi tidak bisa membaca; kolom admin dikosongkan', async () => {
		const admin = await makeAdmin();
		const guest = await api('POST', '/api/collections/support_tickets/records', {
			json: { category: 'lainnya', subject: 'Halo', message: 'Pesan dari tamu', contact_name: 'Tamu', status: 'selesai', admin_note: 'palsu', priority: 'mendesak' },
		});

		assert.equal(guest.status, 200, JSON.stringify(guest.json));
		assert.equal(guest.json.status, 'baru');
		assert.equal(guest.json.admin_note, '');
		assert.equal((await api('GET', '/api/collections/support_tickets/records')).json.items.length, 0);
		assert.equal((await api('GET', '/api/collections/support_tickets/records', { token: admin.token })).json.items.length >= 1, true);
		assert.equal((await api('PATCH', `/api/collections/support_tickets/records/${guest.json.id}`, { json: { status: 'selesai' } })).status, 404);
	});

	test('tiket peserta tidak bisa dipalsukan atas nama orang lain', async () => {
		const a = await signup();
		const b = await signup();
		const t = await api('POST', '/api/collections/support_tickets/records', { token: a.token, json: { owner: b.id, category: 'lainnya', subject: 's', message: 'pesan panjang' } });

		assert.equal(t.json.owner, a.id);
		assert.equal((await api('GET', '/api/collections/support_tickets/records', { token: b.token })).json.items.length, 0);
	});

	test('naik level: pengajuan, persetujuan admin, riwayat tercatat', async () => {
		const admin = await makeAdmin();
		const u = await signup();
		const form = new FormData();

		form.append('owner', u.id);
		form.append('target_level', '2');
		form.append('status', 'approved');
		form.append('admin_note', 'palsu');

		const ver = await api('POST', '/api/collections/level_verifications/records', { token: u.token, form });

		assert.equal(ver.status, 200, JSON.stringify(ver.json));
		assert.equal(ver.json.status, 'pending');
		assert.equal((await api('GET', '/api/collections/level_progress/records', { token: u.token })).json.items[0].verification_status, 'pending');
		assert.equal((await api('PATCH', `/api/collections/level_verifications/records/${ver.json.id}`, { token: u.token, json: { status: 'approved' } })).status, 403);
		assert.equal((await api('PATCH', `/api/collections/level_progress/records/${(await api('GET', '/api/collections/level_progress/records', { token: u.token })).json.items[0].id}`, { token: u.token, json: { current_level: 3 } })).status, 403);

		await api('PATCH', `/api/collections/level_verifications/records/${ver.json.id}`, { token: admin.token, json: { status: 'approved', admin_note: 'lulus', reviewed_by: admin.id } });

		const prog = (await api('GET', '/api/collections/level_progress/records', { token: u.token })).json.items[0];

		assert.equal(prog.current_level, 2);

		const hist = await api('GET', '/api/collections/level_history/records', { token: u.token });

		assert.equal(hist.json.items.length, 1);
		assert.equal(hist.json.items[0].action, 'advanced');
	});
});

describe('server', () => {
	test('pembatas laju mengembalikan 429 untuk upaya login berulang', async () => {
		process.env.RATE_LIMIT = '1';

		try {
			let last = 0;

			for (let i = 0; i < 20; i++) {
				last = (await api('POST', '/api/collections/users/auth-with-password', { json: { identity: 'x@example.test', password: 'salah-salah' } })).status;
			}

			assert.equal(last, 429);
		} finally {
			process.env.RATE_LIMIT = '0';
		}
	});

	test('galat memakai bentuk JSON yang dipahami klien dan header keamanan terpasang', async () => {
		const res = await api('GET', '/api/collections/tidak-ada/records');

		assert.equal(res.status, 404);
		assert.equal(typeof res.json.message, 'string');
		assert.match(res.headers.get('content-security-policy') ?? '', /default-src 'self'/);
		assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
	});
});
