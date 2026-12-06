import { type Collection, fieldMap } from './model.ts';
import { badRequest } from './util.ts';

/**
 * Menerjemahkan filter gaya PocketBase ke SQL, misalnya
 * `owner = 'abc' && (status = 'active' || stock > 0)`.
 *
 * Aman karena: nama kolom hanya dari daftar field koleksi, semua nilai diikat sebagai
 * parameter, dan hanya operator yang dikenal yang diterima.
 */
type Token =
	| { t: 'id'; v: string }
	| { t: 'str'; v: string }
	| { t: 'num'; v: number }
	| { t: 'lit'; v: boolean | null }
	| { t: 'op'; v: string }
	| { t: 'and' | 'or' | 'lp' | 'rp' };

const invalid = () => badRequest('Filter tidak valid.');

function tokenize(src: string): Token[] {
	const out: Token[] = [];
	let i = 0;

	while (i < src.length) {
		const c = src[i]!;

		if (/\s/.test(c)) { i++; continue; }
		if (c === '(') { out.push({ t: 'lp' }); i++; continue; }
		if (c === ')') { out.push({ t: 'rp' }); i++; continue; }
		if (src.startsWith('&&', i)) { out.push({ t: 'and' }); i += 2; continue; }
		if (src.startsWith('||', i)) { out.push({ t: 'or' }); i += 2; continue; }

		const op = ['!=', '>=', '<=', '!~', '=', '>', '<', '~'].find((o) => src.startsWith(o, i));

		if (op) { out.push({ t: 'op', v: op }); i += op.length; continue; }

		if (c === "'" || c === '"') {
			let value = '';

			i++;
			while (i < src.length && src[i] !== c) {
				if (src[i] === '\\' && i + 1 < src.length) i++;
				value += src[i];
				i++;
			}
			if (i >= src.length) throw invalid();
			i++;
			out.push({ t: 'str', v: value });
			continue;
		}

		const num = /^-?\d+(\.\d+)?/.exec(src.slice(i));

		if (num && (i === 0 || !/[A-Za-z0-9_]/.test(src[i - 1]!))) { out.push({ t: 'num', v: Number(num[0]) }); i += num[0].length; continue; }

		const word = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));

		if (word) {
			const w = word[0];

			if (w === 'true') out.push({ t: 'lit', v: true });
			else if (w === 'false') out.push({ t: 'lit', v: false });
			else if (w === 'null') out.push({ t: 'lit', v: null });
			else out.push({ t: 'id', v: w });
			i += w.length;
			continue;
		}

		throw invalid();
	}

	return out;
}

const BASE_COLUMNS = new Set(['id', 'created', 'updated']);
const escapeLike = (s: string) => s.replace(/[\\%_]/g, (m) => '\\' + m);

export interface Compiled { sql: string; params: unknown[] }

export function compileFilter(src: string, col: Collection): Compiled {
	const tokens = tokenize(src);
	const fields = fieldMap(col);
	const params: unknown[] = [];
	let pos = 0;

	const peek = () => tokens[pos];
	const next = () => tokens[pos++];

	function column(name: string) {
		if (!BASE_COLUMNS.has(name) && !fields.has(name)) throw invalid();

		return { sql: '`' + name + '`', kind: fields.get(name)?.kind ?? 'text' };
	}

	function comparison(): string {
		const lhs = next();

		if (!lhs || lhs.t !== 'id') throw invalid();

		const col2 = column(lhs.v);
		const op = next();

		if (!op || op.t !== 'op') throw invalid();

		const rhs = next();

		if (!rhs || !['str', 'num', 'lit'].includes(rhs.t)) throw invalid();

		const value = (rhs as { v: unknown }).v;
		const isEmpty = value === null || value === '';

		if (op.v === '~' || op.v === '!~') {
			if (typeof value !== 'string') throw invalid();
			params.push(`%${escapeLike(value)}%`);

			return `${col2.sql} ${op.v === '~' ? 'LIKE' : 'NOT LIKE'} ? ESCAPE '\\\\'`;
		}

		if (isEmpty && (op.v === '=' || op.v === '!=')) {
			if (col2.kind === 'number' || col2.kind === 'bool') return `${col2.sql} IS ${op.v === '=' ? '' : 'NOT '}NULL`;

			return op.v === '='
				? `(${col2.sql} IS NULL OR ${col2.sql} = '')`
				: `(${col2.sql} IS NOT NULL AND ${col2.sql} <> '')`;
		}

		const bound = typeof value === 'boolean' ? (value ? 1 : 0) : value;

		params.push(bound);
		const sqlOp = op.v === '!=' ? '<>' : op.v;

		// <=> menjaga NULL tetap dianggap berbeda dari nilai yang dicari
		return op.v === '!=' ? `(${col2.sql} <> ? OR ${col2.sql} IS NULL)` : `${col2.sql} ${sqlOp} ?`;
	}

	function primary(): string {
		if (peek()?.t === 'lp') {
			next();
			const inner = or();

			if (next()?.t !== 'rp') throw invalid();

			return `(${inner})`;
		}

		return comparison();
	}

	function and(): string {
		let left = primary();

		while (peek()?.t === 'and') { next(); left = `${left} AND ${primary()}`; }

		return left;
	}

	function or(): string {
		let left = and();

		while (peek()?.t === 'or') { next(); left = `${left} OR ${and()}`; }

		return left;
	}

	if (!tokens.length) return { sql: '1=1', params: [] };

	const sql = or();

	if (pos !== tokens.length) throw invalid();

	return { sql: `(${sql})`, params };
}

/** `-created,name` menjadi ORDER BY yang aman. Selalu ditutup dengan id agar urutannya stabil. */
export function compileSort(src: string | undefined, col: Collection): string {
	const fields = fieldMap(col);
	const parts: string[] = [];

	for (const raw of (src || 'created').split(',').map((s) => s.trim()).filter(Boolean)) {
		const desc = raw.startsWith('-');
		const name = raw.replace(/^[-+]/, '');

		if (!BASE_COLUMNS.has(name) && !fields.has(name)) throw badRequest('Urutan tidak valid.');
		parts.push('`' + name + '`' + (desc ? ' DESC' : ' ASC'));
	}

	if (!parts.some((p) => p.startsWith('`id`'))) parts.push('`id` ASC');

	return parts.join(', ');
}
