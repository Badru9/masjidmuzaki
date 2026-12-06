import type { RecordModel } from 'pocketbase';

/** Normalize an Indonesian phone number to international format (62…). */
export function normalizeWa(v: string): string {
	return String(v || '')
		.replace(/\D/g, '')
		.replace(/^0+/, '62');
}

export type Check = { label: string; ok: boolean; pct: number };

export function completeness(b: RecordModel | null, activeCount: number) {
	const checks: Check[] = [
		{ label: 'Nama usaha', ok: !!b?.name, pct: 10 },
		{ label: 'Deskripsi', ok: !!b?.description, pct: 10 },
		{ label: 'WhatsApp', ok: !!b?.whatsapp, pct: 10 },
		{ label: 'Alamat / wilayah layanan', ok: !!(b?.address || b?.service_area), pct: 10 },
		{ label: 'Produk utama', ok: !!b?.mainProduct, pct: 10 },
		{ label: 'Target pembeli', ok: !!b?.target, pct: 10 },
		{ label: 'Logo', ok: !!b?.logo, pct: 10 },
		{ label: 'Minimal satu produk aktif', ok: activeCount > 0, pct: 20 },
		{ label: 'Jam operasional', ok: !!b?.hours, pct: 10 },
	];
	const pct = checks.reduce((a, c) => a + (c.ok ? c.pct : 0), 0);
	const missing = checks.filter((c) => !c.ok).map((c) => c.label);
	return { pct, missing, checks };
}

export const blockedSlugs = [
	'admin', 'login', 'daftar', 'member', 'dashboard', 'belajar',
	'usaha', 'api', 'www', 'masjidmuzaki', 'program', 'settings',
	'profil-usaha', 'katalog-produk', 'website-saya', 'pengaturan',
];

export function validSlug(slug: string): boolean {
	return /^[a-z0-9-]+$/.test(slug) && !blockedSlugs.includes(slug);
}
