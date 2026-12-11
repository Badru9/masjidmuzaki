import { type Row, exec, query } from './db.ts';
import { compileFilter, compileSort } from './filter.ts';
import { deleteFiles, prepareUpload, saveFiles, type Upload } from './files.ts';
import { type AuthInfo, type Collection, type Field, emptyValue, fieldMap, type Scope } from './model.ts';
import { HttpError, badRequest, fieldError, forbidden, newId, notFound, nowStamp, toStamp } from './util.ts';
import { hashPassword, verifyPassword } from './password.ts';

/** Ubah nilai dari klien (JSON atau form) menjadi nilai bertipe. Kunci yang tidak dikenal dibuang. */
export function coerceBody(col: Collection, input: Row): Row {
	const out: Row = {};
	const fields = fieldMap(col);

	for (const [key, raw] of Object.entries(input)) {
		const f = fields.get(key);

		if (!f) continue;

		const v = raw;

		switch (f.kind) {
			case 'text':
				out[key] = v == null ? '' : String(v).trim() === v ? String(v) : String(v).trim();
				break;
			case 'email':
				out[key] = v == null ? '' : String(v).trim().toLowerCase();
				break;
			case 'number': {
				if (v === '' || v == null) { out[key] = 0; break; }
				const n = Number(v);

				if (!Number.isFinite(n)) throw fieldError(key, 'validation_invalid_number', 'Harus berupa angka.');
				out[key] = n;
				break;
			}
			case 'bool':
				out[key] = v === true || v === 'true' || v === 1 || v === '1';
				break;
			case 'date':
				out[key] = toStamp(v);
				break;
			case 'select':
				out[key] = f.multi ? (Array.isArray(v) ? v.map(String) : v ? [String(v)] : []) : (v == null ? '' : String(v));
				break;
			case 'relation':
				out[key] = v == null || v === '' ? null : String(v);
				break;
			case 'json':
				if (typeof v === 'string') {
					try { out[key] = v === '' ? null : JSON.parse(v); } catch { throw fieldError(key, 'validation_invalid_json', 'JSON tidak valid.'); }
				} else out[key] = v ?? null;
				break;
			case 'file':
				// Berkas hanya lewat unggahan. Nilai kosong berarti menghapus berkas.
				if (v === '' || v == null || (Array.isArray(v) && v.length === 0)) out[key] = f.multi ? [] : '';
				break;
		}
	}

	return out;
}

export function fromDb(col: Collection, db: Row): Row {
	const out: Row = { id: db.id, created: db.created ?? '', updated: db.updated ?? '' };

	for (const f of col.fields) {
		const v = db[f.name];

		if (f.kind === 'bool') out[f.name] = v === 1 || v === true || v === '1';
		else if (f.kind === 'json') out[f.name] = typeof v === 'string' && v !== '' ? safeJson(v) : (v ?? null);
		else if (f.multi) out[f.name] = typeof v === 'string' && v !== '' ? safeJson(v) ?? [] : [];
		else if (f.kind === 'number') out[f.name] = v == null ? 0 : Number(v);
		else if (f.kind === 'relation') out[f.name] = v == null || v === '' ? null : v;
		else out[f.name] = v ?? '';
	}

	if (col.auth) {
		out.password_hash = db.password_hash;
		out.token_version = db.token_version ?? 0;
	}

	return out;
}

const safeJson = (s: string): unknown => { try { return JSON.parse(s); } catch { return null; } };

function toDbValue(f: Field, v: unknown): unknown {
	if (v === undefined) return null;
	if (f.kind === 'bool') return v ? 1 : 0;
	if (f.kind === 'json' || f.multi) return v == null ? null : JSON.stringify(v);

	return v;
}

export function serialize(col: Collection, row: Row, only?: Set<string>): Row {
	const out: Row = {};
	const set = (k: string, v: unknown) => { if (!only || only.has(k)) out[k] = v; };

	set('id', row.id);
	set('collectionId', col.name);
	set('collectionName', col.name);
	set('created', row.created);
	set('updated', row.updated);

	for (const f of col.fields) {
		const v = row[f.name];

		set(f.name, v == null ? emptyValue(f) : v);
	}

	return out;
}

const table = (col: Collection) => '`' + col.name + '`';

function scopeSql(scope: Scope): { sql: string; params: unknown[] } | null {
	if (scope === 'none') return null;
	if (scope === 'all') return { sql: '1=1', params: [] };

	return { sql: `(${scope.sql})`, params: scope.params };
}

export interface ListQuery { page?: number; perPage?: number; sort?: string; filter?: string; fields?: string; skipTotal?: boolean }

export async function listRecords(col: Collection, auth: AuthInfo | null, q: ListQuery) {
	const page = Math.max(1, Math.floor(q.page || 1));
	const perPage = Math.min(500, Math.max(1, Math.floor(q.perPage || 30)));
	const scope = scopeSql(col.rules.read(auth));

	if (!scope) return { page, perPage, totalItems: q.skipTotal ? -1 : 0, totalPages: q.skipTotal ? -1 : 0, items: [] as Row[] };

	const filter = compileFilter(q.filter || '', col);
	const where = `${scope.sql} AND ${filter.sql}`;
	const params = [...scope.params, ...filter.params];
	const order = compileSort(q.sort, col);
	const only = q.fields ? new Set(q.fields.split(',').map((s) => s.trim()).filter((s) => s && s !== '*')) : undefined;

	const rows = await query(`SELECT * FROM ${table(col)} WHERE ${where} ORDER BY ${order} LIMIT ? OFFSET ?`, [...params, perPage, (page - 1) * perPage]);
	let totalItems = -1;

	if (!q.skipTotal) {
		const [c] = await query<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table(col)} WHERE ${where}`, params);

		totalItems = Number(c?.n ?? 0);
	}

	return {
		page,
		perPage,
		totalItems,
		totalPages: totalItems < 0 ? -1 : Math.ceil(totalItems / perPage),
		items: rows.map((r) => serialize(col, fromDb(col, r), only)),
	};
}

/** Baca satu baris yang boleh dilihat `auth`; `null` bila tidak ada atau tidak boleh. */
export async function findVisible(col: Collection, auth: AuthInfo | null, id: string): Promise<Row | null> {
	const scope = scopeSql(col.rules.read(auth));

	if (!scope) return null;

	const rows = await query(`SELECT * FROM ${table(col)} WHERE \`id\` = ? AND ${scope.sql} LIMIT 1`, [id, ...scope.params]);

	return rows[0] ? fromDb(col, rows[0]) : null;
}

export async function findRaw(col: Collection, id: string): Promise<Row | null> {
	const rows = await query(`SELECT * FROM ${table(col)} WHERE \`id\` = ? LIMIT 1`, [id]);

	return rows[0] ? fromDb(col, rows[0]) : null;
}

export async function getRecord(col: Collection, auth: AuthInfo | null, id: string, fields?: string) {
	const row = await findVisible(col, auth, id);

	if (!row) throw notFound();

	return serialize(col, row, fields ? new Set(fields.split(',').map((s) => s.trim())) : undefined);
}

function defaults(col: Collection): Row {
	const r: Row = {};

	for (const f of col.fields) r[f.name] = f.kind === 'relation' ? null : f.kind === 'json' ? null : emptyValue(f);

	return r;
}

/** Validasi bentuk data (wajib, pilihan, email, tautan https). Aturan bisnis ada di hook. */
export function validate(col: Collection, record: Row): void {
	const errors: HttpError['data'] = {};

	for (const f of col.fields) {
		const v = record[f.name];
		const empty = v == null || v === '' || (Array.isArray(v) && v.length === 0);

		if (f.required && empty) { errors[f.name] = { code: 'validation_required', message: 'Wajib diisi.' }; continue; }
		if (empty) continue;

		if (f.kind === 'select') {
			const items = Array.isArray(v) ? v : [v];

			if (items.some((i) => !f.values.includes(String(i)))) errors[f.name] = { code: 'validation_in_invalid', message: 'Pilihan tidak valid.' };
		}
		if (f.kind === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v))) errors[f.name] = { code: 'validation_is_email', message: 'Email tidak valid.' };
		if (f.url) {
			const problem = checkUrl(String(v), f.url === true ? null : f.url);

			if (problem) errors[f.name] = { code: 'validation_invalid_url', message: problem };
		}
		if (f.kind === 'text' && typeof v === 'string' && v.length > 20000) errors[f.name] = { code: 'validation_max_text_constraint', message: 'Teks terlalu panjang.' };
	}

	if (Object.keys(errors).length) throw badRequest('Data tidak valid.', errors);
}

const PLATFORM_DOMAINS: Record<string, string[]> = {
	instagram: ['instagram.com'],
	tiktok: ['tiktok.com'],
	shopee: ['shopee.co.id', 'shopee.com'],
	facebook: ['facebook.com', 'fb.com'],
	youtube: ['youtube.com', 'youtu.be'],
	maps: ['google.com', 'goo.gl'],
};

/** Tautan harus https, tanpa kredensial atau karakter berbahaya, dan sesuai platform bila ditentukan. */
export function checkUrl(value: string, platform: string | null): string | null {
	const s = value.trim();

	if (!s) return null;
	if (/^(javascript|data|file|vbscript|about|blob):/i.test(s)) return 'Tautan tidak aman, harus diawali https://';
	if (!/^https:\/\//i.test(s)) return 'Tautan harus diawali https://';
	if (/^https:\/\/[^/]*@/i.test(s)) return 'Tautan tidak boleh berisi kredensial.';
	for (let i = 0; i < s.length; i++) {
		const c = s.charCodeAt(i);

		if (c < 0x20 || c === 0x7f) return 'Tautan mengandung karakter terlarang.';
	}
	if (s.includes('<') || s.includes('>')) return 'Tautan mengandung karakter terlarang.';

	const host = /^https:\/\/([^/\s:@]+)/i.exec(s)?.[1]?.toLowerCase().split(':')[0] ?? '';

	if (!host || !host.includes('.')) return 'Tautan tidak memiliki nama host yang sah.';
	if (platform) {
		const ok = (PLATFORM_DOMAINS[platform] ?? []).some((d) => host === d || host.endsWith('.' + d));

		if (!ok) return `Domain tidak sesuai platform: ${host}`;
	}

	return null;
}

export interface Incoming { body: Row; files: Map<string, File[]> }

/** Terapkan unggahan baru ke `record` dan kembalikan blob yang perlu disimpan. */
async function applyUploads(col: Collection, record: Row, files: Map<string, File[]>): Promise<Upload[]> {
	const uploads: Upload[] = [];

	for (const f of col.fields) {
		if (f.kind !== 'file') continue;

		const list = files.get(f.name) ?? [];

		if (!list.length) continue;
		if (!f.multi && list.length > 1) throw fieldError(f.name, 'validation_max_file_count', 'Hanya satu berkas.');
		if (list.length > 10) throw fieldError(f.name, 'validation_max_file_count', 'Terlalu banyak berkas.');

		const made = await Promise.all(list.map((file) => prepareUpload(f.name, file)));

		uploads.push(...made);
		record[f.name] = f.multi ? [...((record[f.name] as string[]) ?? []), ...made.map((m) => m.filename)] : made[0]!.filename;
	}

	return uploads;
}

const DUP_RE = /for key '([^']+)'/;

function mapDbError(col: Collection, err: unknown): never {
	const e = err as { code?: string; sqlMessage?: string };

	if (e.code === 'ER_DUP_ENTRY') {
		const key = DUP_RE.exec(e.sqlMessage ?? '')?.[1] ?? '';
		const set = col.unique.find((u) => key.endsWith(uniqueName(col, u)));
		const field = set ? set[set.length - 1]! : 'id';

		throw fieldError(field, 'validation_not_unique', 'Nilai ini sudah dipakai.');
	}

	throw err;
}

export const uniqueName = (col: Collection, fields: string[]) => `uq_${col.name}_${fields.join('_')}`;

const persistable = (col: Collection) => col.fields;

export async function createRecord(col: Collection, auth: AuthInfo | null, input: Incoming) {
	if (col.view) throw notFound();

	const body = coerceBody(col, input.body);

	if (!col.rules.create({ auth, body })) throw forbidden();

	const record: Row = { ...defaults(col), ...body, id: newId(), created: nowStamp(), updated: nowStamp() };

	if (col.auth) await prepareNewUser(record, input.body, auth);

	const uploads = await applyUploads(col, record, input.files);

	await col.hooks.beforeCreate?.({ auth, record });
	validate(col, record);

	const cols = ['id', 'created', 'updated', ...persistable(col).map((f) => f.name), ...(col.auth ? ['password_hash', 'token_version'] : [])];
	const values = cols.map((c) => {
		const f = persistable(col).find((x) => x.name === c);

		return f ? toDbValue(f, record[c]) : record[c] ?? null;
	});

	try {
		await exec(`INSERT INTO ${table(col)} (${cols.map((c) => '`' + c + '`').join(',')}) VALUES (${cols.map(() => '?').join(',')})`, values);
	} catch (err) {
		mapDbError(col, err);
	}

	await saveFiles(col.name, record.id as string, uploads.filter((u) => keeps(col, record, u)));
	await runAfter(col.hooks.afterCreate, { auth, record });

	return serialize(col, record);
}

function keeps(col: Collection, record: Row, u: Upload): boolean {
	const v = record[u.field];

	return Array.isArray(v) ? v.includes(u.filename) : v === u.filename;
}

async function runAfter(fn: ((c: { auth: AuthInfo | null; record: Row; existing?: Row }) => void | Promise<void>) | undefined, ctx: { auth: AuthInfo | null; record: Row; existing?: Row }) {
	if (!fn) return;

	try {
		await fn(ctx);
	} catch (err) {
		console.error('[hook sesudah] gagal:', err);
	}
}

export async function updateRecord(col: Collection, auth: AuthInfo | null, id: string, input: Incoming) {
	if (col.view) throw notFound();

	const existing = await findRaw(col, id);

	if (!existing || !(await findVisible(col, auth, id))) throw notFound();

	const body = coerceBody(col, input.body);

	if (!col.rules.update({ auth, body, existing })) throw forbidden();

	const record: Row = { ...existing, ...body, id, updated: nowStamp() };

	if (col.auth) await prepareUserUpdate(record, existing, input.body, auth);

	const uploads = await applyUploads(col, record, input.files);

	await col.hooks.beforeUpdate?.({ auth, record, existing });
	validate(col, record);

	const fields = persistable(col);
	const extra = col.auth ? ['password_hash', 'token_version'] : [];
	const names = ['updated', ...fields.map((f) => f.name), ...extra];
	const values = names.map((c) => {
		const f = fields.find((x) => x.name === c);

		return f ? toDbValue(f, record[c]) : record[c] ?? null;
	});

	try {
		await exec(`UPDATE ${table(col)} SET ${names.map((c) => '`' + c + '` = ?').join(', ')} WHERE \`id\` = ?`, [...values, id]);
	} catch (err) {
		mapDbError(col, err);
	}

	await saveFiles(col.name, id, uploads.filter((u) => keeps(col, record, u)));

	for (const f of fields) {
		if (f.kind !== 'file') continue;

		const v = record[f.name];

		await deleteFiles(col.name, id, f.name, Array.isArray(v) ? (v as string[]) : v ? [String(v)] : []);
	}

	await runAfter(col.hooks.afterUpdate, { auth, record, existing });

	return serialize(col, record);
}

export async function deleteRecord(col: Collection, auth: AuthInfo | null, id: string): Promise<void> {
	if (col.view) throw notFound();

	const existing = await findRaw(col, id);

	if (!existing || !(await findVisible(col, auth, id))) throw notFound();
	if (!col.rules.delete({ auth, body: {}, existing })) throw forbidden();

	await col.hooks.beforeDelete?.({ auth, record: existing, existing });
	await exec(`DELETE FROM ${table(col)} WHERE \`id\` = ?`, [id]);
	await deleteFiles(col.name, id);
	await runAfter(col.hooks.afterDelete, { auth, record: existing, existing });
}

// ---- akun pengguna

async function prepareNewUser(record: Row, raw: Row, auth: AuthInfo | null): Promise<void> {
	const password = String(raw.password ?? '');

	if (password.length < 8) throw fieldError('password', 'validation_length_out_of_range', 'Kata sandi minimal 8 karakter.');
	if (password.length > 72) throw fieldError('password', 'validation_length_out_of_range', 'Kata sandi terlalu panjang.');
	if (password !== String(raw.passwordConfirm ?? '')) throw fieldError('passwordConfirm', 'validation_values_mismatch', 'Konfirmasi kata sandi tidak sama.');

	record.password_hash = await hashPassword(password);
	record.token_version = 0;
	// Hanya admin yang boleh memastikan email sudah benar (mis. peserta yang mendaftar lewat WhatsApp).
	record.verified = auth?.role === 'admin' && record.verified === true;
}

async function prepareUserUpdate(record: Row, existing: Row, raw: Row, auth: AuthInfo | null): Promise<void> {
	record.verified = existing.verified;
	record.email = existing.email;

	if (raw.password === undefined || raw.password === '') return;

	const password = String(raw.password);
	const isSelf = auth?.id === existing.id;

	if (password.length < 8 || password.length > 72) throw fieldError('password', 'validation_length_out_of_range', 'Kata sandi 8 sampai 72 karakter.');
	if (password !== String(raw.passwordConfirm ?? '')) throw fieldError('passwordConfirm', 'validation_values_mismatch', 'Konfirmasi kata sandi tidak sama.');
	if (isSelf && auth?.role !== 'admin') {
		if (!(await verifyPassword(String(raw.oldPassword ?? ''), String(existing.password_hash)))) throw fieldError('oldPassword', 'validation_invalid_old_password', 'Kata sandi lama salah.');
	}

	record.password_hash = await hashPassword(password);
	record.token_version = Number(existing.token_version ?? 0) + 1;
}

export { fieldMap };
