import { type Row, exec, query } from './db.ts';
import { fromDb } from './records.ts';
import { mustCollection } from './registry.ts';
import { newId, nowStamp } from './util.ts';
import type { Field } from './model.ts';

/**
 * Tulis langsung ke database dari hook server. Melewati aturan akses (yang hanya berlaku
 * untuk permintaan dari browser), jadi hanya dipakai kode server yang tepercaya.
 */
const dbValue = (f: Field | undefined, v: unknown) => {
	if (v === undefined) return null;
	if (f?.kind === 'bool') return v ? 1 : 0;
	if (f?.kind === 'json' || f?.multi) return v == null ? null : JSON.stringify(v);

	return v;
};

export async function systemCreate(collection: string, data: Row): Promise<Row> {
	const col = mustCollection(collection);
	const row: Row = { id: newId(), created: nowStamp(), updated: nowStamp(), ...data };
	const names = ['id', 'created', 'updated', ...col.fields.map((f) => f.name)];

	await exec(
		`INSERT INTO \`${col.name}\` (${names.map((n) => '`' + n + '`').join(',')}) VALUES (${names.map(() => '?').join(',')})`,
		names.map((n) => dbValue(col.fields.find((f) => f.name === n), row[n])),
	);

	return row;
}

export async function systemUpdate(collection: string, id: string, patch: Row): Promise<void> {
	const col = mustCollection(collection);
	const data: Row = { ...patch, updated: nowStamp() };
	const names = Object.keys(data);

	await exec(
		`UPDATE \`${col.name}\` SET ${names.map((n) => '`' + n + '` = ?').join(', ')} WHERE \`id\` = ?`,
		[...names.map((n) => dbValue(col.fields.find((f) => f.name === n), data[n])), id],
	);
}

export async function systemFind(collection: string, where: string, params: unknown[] = []): Promise<Row[]> {
	const col = mustCollection(collection);
	const rows = await query(`SELECT * FROM \`${col.name}\` WHERE ${where}`, params);

	return rows.map((r) => fromDb(col, r));
}

export async function systemCount(collection: string, where: string, params: unknown[] = []): Promise<number> {
	const [r] = await query<{ n: number }>(`SELECT COUNT(*) AS n FROM \`${collection}\` WHERE ${where}`, params);

	return Number(r?.n ?? 0);
}
