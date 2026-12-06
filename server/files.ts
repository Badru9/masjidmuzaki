import { randomBytes } from 'node:crypto';
import { exec, query } from './db.ts';
import { badRequest, nowStamp } from './util.ts';

/**
 * Berkas unggahan disimpan di database (tabel `files`), bukan di disk, supaya ikut
 * tercadangkan dan tidak hilang saat aplikasi di-deploy ulang di hosting.
 */
export const MAX_FILE_BYTES = 5 * 1024 * 1024;

const SIGNATURES: { mime: string; ext: string; test: (b: Buffer) => boolean }[] = [
	{ mime: 'image/jpeg', ext: 'jpg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
	{ mime: 'image/png', ext: 'png', test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
	{ mime: 'image/webp', ext: 'webp', test: (b) => b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP' },
	{ mime: 'image/gif', ext: 'gif', test: (b) => b.subarray(0, 4).toString('latin1') === 'GIF8' },
	{ mime: 'application/pdf', ext: 'pdf', test: (b) => b.subarray(0, 5).toString('latin1') === '%PDF-' },
];

export interface Upload { field: string; filename: string; mime: string; data: Buffer }

/** Memeriksa isi berkas (bukan nama atau jenis yang diklaim klien) dan memberi nama aman. */
export async function prepareUpload(field: string, file: File): Promise<Upload> {
	if (file.size > MAX_FILE_BYTES) throw badRequest('Ukuran berkas maksimal 5 MB.', { [field]: { code: 'validation_file_size_limit', message: 'Berkas terlalu besar.' } });

	const data = Buffer.from(await file.arrayBuffer());
	const kind = SIGNATURES.find((s) => s.test(data));

	if (!kind) throw badRequest('Jenis berkas tidak diizinkan.', { [field]: { code: 'validation_invalid_mime_type', message: 'Hanya gambar JPG, PNG, WebP, GIF, atau PDF.' } });

	const base = file.name.replace(/\.[^.]*$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'berkas';

	return { field, filename: `${base}_${randomBytes(5).toString('hex')}.${kind.ext}`, mime: kind.mime, data };
}

export async function saveFiles(collection: string, recordId: string, uploads: Upload[]): Promise<void> {
	for (const u of uploads) {
		await exec(
			'INSERT INTO `files` (`collection`,`record_id`,`field`,`filename`,`mime`,`size`,`data`,`created`) VALUES (?,?,?,?,?,?,?,?)',
			[collection, recordId, u.field, u.filename, u.mime, u.data.length, u.data, nowStamp()],
		);
	}
}

/** Hapus berkas record. Tanpa `keep`, semuanya; dengan `keep`, hanya yang tidak ada di daftar. */
export async function deleteFiles(collection: string, recordId: string, field?: string, keep: string[] = []): Promise<void> {
	const rows = await query<{ filename: string }>(
		'SELECT `filename` FROM `files` WHERE `collection` = ? AND `record_id` = ?' + (field ? ' AND `field` = ?' : ''),
		field ? [collection, recordId, field] : [collection, recordId],
	);

	for (const r of rows) {
		if (keep.includes(r.filename)) continue;
		await exec('DELETE FROM `files` WHERE `collection` = ? AND `record_id` = ? AND `filename` = ?', [collection, recordId, r.filename]);
	}
}

export async function readFile(collection: string, recordId: string, filename: string) {
	const rows = await query<{ field: string; mime: string; data: Buffer }>(
		'SELECT `field`,`mime`,`data` FROM `files` WHERE `collection` = ? AND `record_id` = ? AND `filename` = ? LIMIT 1',
		[collection, recordId, filename],
	);

	return rows[0] ?? null;
}
