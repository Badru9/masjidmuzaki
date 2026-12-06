import type { Row } from './db.ts';

export type FieldKind = 'text' | 'number' | 'bool' | 'date' | 'select' | 'json' | 'relation' | 'file' | 'email';

export interface Field {
	name: string;
	kind: FieldKind;
	required: boolean;
	/** Kolom bisa diberi indeks (VARCHAR), bukan TEXT. */
	short: boolean;
	values: string[];
	multi: boolean;
	/** Berkas hanya bisa dibuka pemilik atau admin, memakai token berkas. */
	protectedFile: boolean;
	/** Nilai teks harus tautan https yang sah. `true` untuk umum, atau nama platform. */
	url: boolean | string;
}

export type AuthInfo = { id: string; role: string; email: string; row: Row };

/** Cakupan baca: seluruh baris, tidak ada, atau penyaring SQL. */
export type Scope = 'all' | 'none' | { sql: string; params: unknown[] };

export interface WriteCtx {
	auth: AuthInfo | null;
	/** Hanya kolom yang dikirim klien. */
	body: Row;
	existing?: Row;
}

export interface Rules {
	read: (auth: AuthInfo | null) => Scope;
	create: (ctx: WriteCtx) => boolean;
	update: (ctx: WriteCtx) => boolean;
	delete: (ctx: WriteCtx) => boolean;
}

export interface HookCtx {
	auth: AuthInfo | null;
	/** Nilai yang akan disimpan. Boleh diubah di hook `before*`. */
	record: Row;
	existing?: Row;
}

export interface Hooks {
	beforeCreate?: (ctx: HookCtx) => void | Promise<void>;
	afterCreate?: (ctx: HookCtx) => void | Promise<void>;
	beforeUpdate?: (ctx: HookCtx) => void | Promise<void>;
	afterUpdate?: (ctx: HookCtx) => void | Promise<void>;
	beforeDelete?: (ctx: HookCtx) => void | Promise<void>;
	afterDelete?: (ctx: HookCtx) => void | Promise<void>;
}

export interface Collection {
	name: string;
	/** Koleksi akun pengguna: punya email, kata sandi, dan token. */
	auth: boolean;
	/** SQL `SELECT ...` bila koleksi ini hanya tampilan baca (view). */
	view?: string;
	/** Koleksi dasar tempat berkas tampilan ini disimpan. */
	fileSource?: string;
	fields: Field[];
	unique: string[][];
	index: string[];
	rules: Rules;
	hooks: Hooks;
}

const KINDS = new Set(['text', 'number', 'bool', 'date', 'json', 'email', 'url', 'rel', 'file', 'files']);

/**
 * Menulis field ringkas. Contoh: `text required short`, `select:a|b|c`, `rel required`,
 * `text url:shopee`, `file protected`, `files`.
 */
export function parseField(name: string, spec: string): Field {
	const [head = '', ...flags] = spec.trim().split(/\s+/);
	const field: Field = { name, kind: 'text', required: false, short: false, values: [], multi: false, protectedFile: false, url: false };

	if (head.startsWith('select')) {
		field.kind = 'select';
		field.values = head.slice('select:'.length).split('|').filter(Boolean);
		field.short = true;
	} else if (head === 'multiselect' || head.startsWith('multiselect:')) {
		field.kind = 'select';
		field.multi = true;
		field.values = head.slice('multiselect:'.length).split('|').filter(Boolean);
	} else if (KINDS.has(head)) {
		if (head === 'rel') { field.kind = 'relation'; field.short = true; }
		else if (head === 'files') { field.kind = 'file'; field.multi = true; }
		else if (head === 'url') { field.kind = 'text'; field.url = true; }
		else field.kind = head as FieldKind;
	} else {
		throw new Error(`Jenis field tidak dikenal: ${spec}`);
	}

	for (const flag of flags) {
		if (flag === 'required') field.required = true;
		else if (flag === 'short') field.short = true;
		else if (flag === 'protected') field.protectedFile = true;
		else if (flag === 'url') field.url = true;
		else if (flag.startsWith('url:')) field.url = flag.slice(4);
		else throw new Error(`Penanda tidak dikenal "${flag}" pada ${name}`);
	}

	return field;
}

export const fieldMap = (col: Collection): Map<string, Field> => new Map(col.fields.map((f) => [f.name, f]));

/** Nilai awal yang dikirim ke klien bila kolom kosong. */
export function emptyValue(f: Field): unknown {
	if (f.multi) return [];

	switch (f.kind) {
		case 'number': return 0;
		case 'bool': return false;
		case 'json': return null;
		default: return '';
	}
}
