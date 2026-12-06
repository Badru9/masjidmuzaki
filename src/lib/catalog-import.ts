import * as XLSX from 'xlsx';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';

/**
 * Impor dan ekspor katalog, seluruhnya di browser. Aturan akses PocketBase tetap
 * membatasi data pada milik peserta. Batas 20 produk dan 5 MB diperiksa di sini.
 */

export const TEMPLATE_COLUMNS = [
	'sku',
	'nama_produk',
	'deskripsi',
	'kategori',
	'harga_jual',
	'stok',
	'berat_gram',
	'status_tampil',
	'harga_promo',
	'nama_varian',
	'nilai_varian',
	'url_foto_utama',
	'url_foto_tambahan_1',
	'url_foto_tambahan_2',
	'url_foto_tambahan_3',
	'link_shopee',
	'link_tiktok',
	'link_marketplace_lain',
	'nomor_whatsapp',
	'catatan',
] as const;

const ALIASES: Record<string, string[]> = {
	sku: ['sku', 'sku induk', 'sku produk', 'product sku', 'kode sku', 'kode produk'],
	nama_produk: ['nama_produk', 'nama produk', 'product name', 'nama'],
	deskripsi: ['deskripsi', 'deskripsi produk', 'description'],
	kategori: ['kategori', 'category'],
	harga_jual: ['harga_jual', 'harga', 'harga jual', 'price', 'harga normal'],
	stok: ['stok', 'stock', 'kuantitas'],
	berat_gram: ['berat_gram', 'berat', 'berat gram', 'weight', 'berat (gram)'],
	status_tampil: ['status_tampil', 'status', 'status produk'],
	harga_promo: ['harga_promo', 'harga promo', 'promo'],
	nama_varian: ['nama_varian', 'varian', 'variant'],
	nilai_varian: ['nilai_varian', 'nilai varian'],
	url_foto_utama: ['url_foto_utama', 'foto', 'gambar', 'url foto', 'image'],
	url_foto_tambahan_1: ['url_foto_tambahan_1', 'foto 2', 'gambar 2'],
	url_foto_tambahan_2: ['url_foto_tambahan_2', 'foto 3'],
	url_foto_tambahan_3: ['url_foto_tambahan_3', 'foto 4'],
	link_shopee: ['link_shopee', 'shopee', 'url shopee'],
	link_tiktok: ['link_tiktok', 'tiktok', 'tiktok shop'],
	link_marketplace_lain: ['link_marketplace_lain', 'marketplace', 'tokopedia'],
	nomor_whatsapp: ['nomor_whatsapp', 'whatsapp', 'no whatsapp', 'nomor wa'],
	catatan: ['catatan', 'notes', 'catatan internal'],
};

export type MappedRow = {
	line: number;
	values: Record<string, string>;
	issues: string[];
	duplicateInFile: boolean;
	exists: boolean;
};

const norm = (value: string) => value.toLowerCase().replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();

export function suggestMapping(headers: string[]): Record<string, string> {
	const mapping: Record<string, string> = {};
	for (const column of TEMPLATE_COLUMNS) {
		const aliases = ALIASES[column].map(norm);
		const hit = headers.find((header) => aliases.includes(norm(header)));
		if (hit) mapping[column] = hit;
	}
	return mapping;
}

function dangerousCell(value: string): boolean {
	const text = value.replace(/^\uFEFF/, '');
	return /^[=+\-@\t\r]/.test(text);
}

function privateHost(hostname: string): boolean {
	const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
	if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') || host === '0.0.0.0') return true;
	if (host === 'metadata.google.internal' || host.endsWith('.localhost')) return true;
	const v4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
	if (v4) {
		const n = v4.slice(1).map(Number);
		if (n.some((part) => part > 255)) return true;
		if (n[0] === 10 || n[0] === 127 || n[0] === 0) return true;
		if (n[0] === 169 && n[1] === 254) return true;
		if (n[0] === 172 && n[1] >= 16 && n[1] <= 31) return true;
		if (n[0] === 192 && n[1] === 168) return true;
		if (n[0] === 100 && n[1] >= 64 && n[1] <= 127) return true;
	}
	if (host.includes(':') && (host.startsWith('fc') || host.startsWith('fd') || host === '::1' || host.startsWith('fe80'))) return true;
	return false;
}

export function validateImageUrl(raw: string): string | null {
	if (!raw) return null;
	let url: URL;
	try {
		url = new URL(raw);
	} catch {
		return 'URL foto tidak valid';
	}
	if (url.protocol !== 'https:') return 'URL foto wajib HTTPS';
	if (url.username || url.password) return 'URL foto tidak boleh berisi kredensial';
	if (privateHost(url.hostname)) return 'URL foto menuju jaringan privat';
	return null;
}

export function parseTable(buffer: ArrayBuffer, filename: string): { headers: string[]; rows: string[][] } {
	const lower = filename.toLowerCase();
	if (lower.endsWith('.xlsm') || lower.endsWith('.xlsb') || lower.endsWith('.xltm')) {
		throw new Error('File makro tidak diterima.');
	}
	const text = new TextDecoder('latin1').decode(buffer);
	if (/vbaProject|macrosheets|xl\/embeddings/i.test(text)) {
		throw new Error('File berisi makro atau objek tertanam dan ditolak.');
	}
	if (lower.endsWith('.csv') || lower.endsWith('.txt')) {
		const decoded = new TextDecoder().decode(buffer).replace(/^\uFEFF/, '');
		if (decoded.includes('\u0000')) throw new Error('File CSV tidak valid.');
		return sheetToTable(XLSX.read(decoded, { type: 'string', raw: false }));
	}
	const book = XLSX.read(buffer, { type: 'array', cellFormula: true, bookVBA: true });
	if ((book as { vbaraw?: unknown }).vbaraw) throw new Error('File berisi makro dan ditolak.');
	return sheetToTable(book);
}

function sheetToTable(book: XLSX.WorkBook): { headers: string[]; rows: string[][] } {
	const sheet = book.Sheets[book.SheetNames[0]];
	if (!sheet) throw new Error('Lembar kerja kosong.');
	const matrix = XLSX.utils.sheet_to_json<(string | number | null)[]>(sheet, { header: 1, raw: false, defval: '' });
	const headers = (matrix[0] || []).map((cell) => String(cell ?? '').trim()).filter((cell, index, all) => cell || index < all.length);
	const width = Math.max(headers.length, 1);
	const rows = matrix.slice(1).filter((row) => row.some((cell) => String(cell ?? '').trim() !== '')).map((row) => {
		const values = Array.from({ length: width }, (_, index) => String(row[index] ?? '').trim());
		if (values.some(dangerousCell)) throw new Error('Sel berisi formula atau awalan berbahaya ditolak.');
		return values;
	});
	if (rows.length > 20) throw new Error('Pilot hanya menerima maksimal 20 produk per berkas.');
	return { headers: headers.slice(0, width), rows };
}

export function applyMapping(headers: string[], rows: string[][], mapping: Record<string, string>): MappedRow[] {
	const seen = new Set<string>();
	return rows.map((row, index) => {
		const values: Record<string, string> = {};
		const issues: string[] = [];
		for (const column of TEMPLATE_COLUMNS) {
			const header = mapping[column];
			const at = header ? headers.indexOf(header) : -1;
			values[column] = at >= 0 ? row[at] || '' : '';
			if (values[column] && dangerousCell(values[column])) issues.push(column + ' berisi formula');
		}
		if (!values.sku) issues.push('SKU kosong');
		if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,40}$/.test(values.sku)) issues.push('SKU hanya huruf, angka, titik, garis, atau garis bawah');
		if (!values.nama_produk) issues.push('Nama produk kosong');
		const price = Number(String(values.harga_jual).replace(/[^\d.]/g, ''));
		const stock = Number(String(values.stok).replace(/[^\d.]/g, ''));
		const weight = Number(String(values.berat_gram).replace(/[^\d.]/g, ''));
		if (!Number.isFinite(price) || price < 0) issues.push('Harga jual harus angka');
		if (!Number.isFinite(stock) || stock < 0) issues.push('Stok harus angka');
		if (values.berat_gram && (!Number.isFinite(weight) || weight < 0)) issues.push('Berat harus angka dalam gram');
		const status = norm(values.status_tampil || 'draft');
		if (!['draft', 'aktif', 'active'].includes(status)) issues.push('Status hanya draft atau aktif');
		if (values.harga_promo) {
			const promo = Number(String(values.harga_promo).replace(/[^\d.]/g, ''));
			if (!Number.isFinite(promo) || promo < 0 || promo > price) issues.push('Harga promo tidak valid');
		}
		for (const key of ['url_foto_utama', 'url_foto_tambahan_1', 'url_foto_tambahan_2', 'url_foto_tambahan_3']) {
			const problem = validateImageUrl(values[key]);
			if (problem) issues.push(problem);
		}
		const skuKey = values.sku.toLowerCase();
		const duplicateInFile = skuKey ? seen.has(skuKey) : false;
		if (skuKey) seen.add(skuKey);
		if (duplicateInFile) issues.push('SKU ganda di dalam berkas');
		return { line: index + 2, values, issues, duplicateInFile, exists: false };
	});
}

const MAX_BYTES = 5 * 1024 * 1024;

type CatalogRecord = Record<string, unknown> & { id: string; sku: string };

function ownerId(): string {
	const id = pb.authStore.record?.id;
	if (!pb.authStore.isValid || !id) throw new Error('Login diperlukan.');
	return id;
}

const ownCatalog = () =>
	pb.collection('catalog').getList<CatalogRecord>(1, 50, { filter: pb.filter('owner = {:owner}', { owner: ownerId() }), requestKey: null });

/** Banyak situs melarang browser mengunduh gambarnya (CORS); produk itu disimpan sebagai draft. */
async function copyImage(raw: string): Promise<File | null> {
	if (validateImageUrl(raw)) return null;
	try {
		const response = await fetch(raw, { redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000) });
		if (!response.ok) return null;
		const blob = await response.blob();
		if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(blob.type) || blob.size > 2 * 1024 * 1024) return null;
		return new File([blob], 'foto.' + blob.type.split('/')[1]!.replace('jpeg', 'jpg'), { type: blob.type });
	} catch {
		return null;
	}
}

const toNumber = (value: string | undefined) => String(Number(String(value).replace(/[^\d.]/g, '')) || 0);

export type ImportOptions = {
	intent: 'preview' | 'commit';
	mode: string;
	consent: boolean;
	mapping: Record<string, string>;
};

/** Catat impor atau ekspor ke log audit. Kegagalan mencatat tidak boleh menggagalkan aksinya. */
async function writeAudit(action: string, summary: string, rowCount: number) {
	try {
		await pb.collection('catalog_audits').create({ owner: ownerId(), action, summary: summary.slice(0, 2000), row_count: rowCount }, { requestKey: null });
	} catch {
		/* abaikan */
	}
}

export async function importCatalog(file: File, { intent, mode, consent, mapping: chosen }: ImportOptions) {
	const owner = ownerId();
	if (file.size > MAX_BYTES) throw new Error('Berkas melebihi 5 MB.');
	const parsed = parseTable(await file.arrayBuffer(), file.name || 'katalog.csv');
	const mapping = intent === 'commit' ? chosen : suggestMapping(parsed.headers);
	const owned = await ownCatalog();
	const bySku = new Map(owned.items.map((item) => [String(item.sku).toLowerCase(), item.id]));
	const rows = applyMapping(parsed.headers, parsed.rows, mapping)
		.map((row) => ({ ...row, exists: bySku.has((row.values.sku || '').toLowerCase()) }));

	const summary = {
		ready: rows.filter((row) => row.issues.length === 0 && !row.duplicateInFile).length,
		broken: rows.filter((row) => row.issues.length > 0).length,
		duplicates: rows.filter((row) => row.duplicateInFile || row.exists).length,
		existing: rows.filter((row) => row.exists).length,
	};

	if (intent !== 'commit') {
		return { ...summary, headers: parsed.headers, columns: [...TEMPLATE_COLUMNS] as string[], mapping, rows, failedPhotos: 0 };
	}

	const hasPhoto = rows.some((row) => row.values.url_foto_utama || row.values.url_foto_tambahan_1);
	if (hasPhoto && !consent) throw new Error('Setujui hak penggunaan foto sebelum menyimpan.');

	let created = 0;
	let updated = 0;
	let skipped = 0;
	let failedPhotos = 0;

	for (const row of rows) {
		const v = row.values as Record<string, string>;
		if (row.issues.length > 0 || row.duplicateInFile) {
			skipped += 1;
			continue;
		}
		const existingId = bySku.get(v.sku!.toLowerCase());
		if ((existingId && mode !== 'update') || (!existingId && owned.totalItems + created >= 20)) {
			skipped += 1;
			continue;
		}
		const fields: Record<string, string> = {
			sku: v.sku!,
			name: v.nama_produk!,
			description: v.deskripsi!,
			short_description: v.deskripsi!.slice(0, 240),
			category: v.kategori!,
			price: toNumber(v.harga_jual),
			promo: toNumber(v.harga_promo),
			stock: toNumber(v.stok),
			weight: toNumber(v.berat_gram),
			product_status: ['aktif', 'active'].includes(v.status_tampil!.toLowerCase()) ? 'active' : 'draft',
			variant_name: v.nama_varian!,
			variant_value: v.nilai_varian!,
			shopee: v.link_shopee!,
			tiktok: v.link_tiktok!,
			marketplace_other: v.link_marketplace_lain!,
			whatsapp: v.nomor_whatsapp!,
			notes: v.catatan!,
			photo_consent: consent ? 'true' : 'false',
		};
		const form = new FormData();
		for (const [key, value] of Object.entries(fields)) form.set(key, value);
		if (!existingId) form.set('owner', owner);

		const photos: [string, string][] = [
			['image_main', v.url_foto_utama!],
			...['url_foto_tambahan_1', 'url_foto_tambahan_2', 'url_foto_tambahan_3'].map((key): [string, string] => ['image_extra', v[key]!]),
		];
		for (const [field, url] of photos) {
			if (!url) continue;
			const copied = await copyImage(url);
			if (copied) form.append(field, copied);
			else {
				failedPhotos += 1;
				form.set('product_status', 'draft');
			}
		}

		try {
			if (existingId) {
				await pb.collection('catalog').update(existingId, form, { requestKey: null });
				updated += 1;
			} else {
				await pb.collection('catalog').create(form, { requestKey: null });
				created += 1;
			}
		} catch {
			skipped += 1;
		}
	}

	await writeAudit('import', `mode=${mode}; dibuat=${created}; diperbarui=${updated}; dilewati=${skipped}; foto_gagal=${failedPhotos}`, created + updated);

	return { ...summary, created, updated, skipped, failedPhotos };
}

export async function catalogFile(format: 'csv' | 'xlsx', template: boolean): Promise<Blob> {
	const items = template ? [] : (await ownCatalog()).items;

	if (!template) await writeAudit('export', 'Ekspor katalog milik peserta, tanpa data keuangan.', items.length);
	const rows: unknown[][] = items.map((item) => [
		item.sku, item.name, item.description || item.short_description, item.category, item.price, item.stock, item.weight,
		item.product_status === 'active' ? 'aktif' : 'draft', item.promo, item.variant_name, item.variant_value,
		'', '', '', '', item.shopee, item.tiktok, item.marketplace_other, item.whatsapp, item.notes,
	]);

	if (format === 'csv') {
		// Awalan tanda kutip mencegah isi sel dijalankan sebagai formula oleh spreadsheet.
		const cell = (value: unknown) => '"' + String(value ?? '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""') + '"';
		const lines = [TEMPLATE_COLUMNS.join(','), ...rows.map((row) => row.map(cell).join(','))];
		return new Blob(['\uFEFF' + lines.join('\n') + '\n'], { type: 'text/csv; charset=utf-8' });
	}

	const book = XLSX.utils.book_new();
	XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([Array.from(TEMPLATE_COLUMNS), ...rows]), 'Katalog');
	return new Blob([XLSX.write(book, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
