import type { RecordModel } from 'pocketbase';
import { LEVELS, levelDef } from '@/data/levels';

export interface ProfileCheck {
	label: string;
	ok: boolean;
	pct: number;
	reason?: string;
	action?: string;
}

/** Kelengkapan profil peserta (gabungan data user + usaha). */
export function profileCompleteness(
	user: RecordModel | null,
	business: RecordModel | null,
): { pct: number; checks: ProfileCheck[]; missing: ProfileCheck[] } {
	const checks: ProfileCheck[] = [
		{
			label: 'Nama',
			ok: !!user?.name,
			pct: 10,
			reason: 'Nama belum diisi.',
			action: 'Buka Akun Saya dan isi nama lengkap.',
		},
		{
			label: 'Foto',
			ok: !!user?.avatar,
			pct: 10,
			reason: 'Foto profil belum diunggah.',
			action: 'Unggah foto di Akun Saya.',
		},
		{
			label: 'WhatsApp',
			ok: !!user?.phone,
			pct: 10,
			reason: 'Nomor WhatsApp belum diisi.',
			action: 'Isi nomor WhatsApp di Akun Saya.',
		},
		{
			label: 'Email terverifikasi',
			ok: !!user?.verified,
			pct: 15,
			reason: 'Email belum terverifikasi.',
			action: 'Buka email Anda dan klik tautan verifikasi dari Masjid Muzaki.',
		},
		{
			label: 'Masjid asal',
			ok: !!user?.mosque_or_community,
			pct: 10,
			reason: 'Masjid/komunitas asal belum diisi.',
			action: 'Isi masjid asal di Akun Saya.',
		},
		{
			label: 'Kota/kecamatan',
			ok: !!user?.city,
			pct: 10,
			reason: 'Kota/kecamatan belum diisi.',
			action: 'Isi kota/kecamatan di Akun Saya.',
		},
		{
			label: 'Status usaha',
			ok: !!business,
			pct: 5,
			reason: 'Profil usaha belum dibuat.',
			action: 'Lengkapi onboarding usaha di Area Peserta.',
		},
		{
			label: 'Nama usaha',
			ok: !!business?.name,
			pct: 10,
			reason: 'Nama usaha belum diisi.',
			action: 'Isi nama usaha di Profil Usaha.',
		},
		{
			label: 'Produk yang dijual',
			ok: !!business?.mainProduct,
			pct: 10,
			reason: 'Produk utama belum diisi.',
			action: 'Isi produk utama di Profil Usaha.',
		},
		{
			label: 'Persetujuan penggunaan data',
			ok: !!user?.consent_data_use,
			pct: 10,
			reason: 'Belum menyetujui penggunaan data.',
			action: 'Beri tanda persetujuan penggunaan data di Akun Saya.',
		},
	];
	const pct = checks.reduce((a, c) => a + (c.ok ? c.pct : 0), 0);
	const missing = checks.filter((c) => !c.ok);
	return { pct, checks, missing };
}

export interface RequirementStatus {
	id: string;
	label: string;
	hint: string;
	type: 'auto' | 'evidence';
	ok: boolean;
	reason?: string;
	action?: string;
}

/** Status setiap syarat Level 1, dihitung dari data peserta. */
export function levelRequirements(
	user: RecordModel | null,
	business: RecordModel | null,
	products: RecordModel[],
	verification: RecordModel | null,
): RequirementStatus[] {
	const profile = profileCompleteness(user, business);
	const profileOk = profile.pct >= 80 && !!user?.verified;
	const activeProducts = products.filter((p) => p.product_status === 'active');
	const hasMarketplace = !!(business?.instagram || business?.tiktok || business?.shopee_url);
	const mapsStatus = business?.google_status || 'belum_dimulai';
	const mapsOk = mapsStatus !== 'belum_dimulai';
	const websiteStatus = business?.website_status || 'incomplete';
	const websiteOk = websiteStatus === 'ready' || websiteStatus === 'published';
	const hasEvidence = !!(verification?.evidence && (Array.isArray(verification.evidence) ? verification.evidence.length > 0 : true));

	const list: RequirementStatus[] = [
		{
			id: 'profile', label: 'Profil peserta lengkap (min. 80%)', hint: 'Data dasar & persetujuan penggunaan data', type: 'auto',
			ok: profileOk,
			reason: profile.pct < 80 ? `Kelengkapan profil ${profile.pct}%, perlu minimal 80%.` : 'Email belum terverifikasi.',
			action: profile.pct < 80 ? 'Lengkapi data profil di Akun Saya.' : 'Verifikasi email Anda melalui tautan yang dikirim.',
		},
		{
			id: 'business', label: 'Profil usaha selesai', hint: 'Nama, deskripsi, produk utama terisi', type: 'auto',
			ok: !!(business?.name && business?.description && business?.mainProduct),
			reason: 'Profil usaha belum lengkap.',
			action: 'Lengkapi nama, deskripsi, dan produk utama di Profil Usaha.',
		},
		{
			id: 'product', label: 'Minimal satu produk aktif', hint: 'Katalog memiliki produk berstatus aktif', type: 'auto',
			ok: activeProducts.length > 0,
			reason: 'Belum ada produk aktif.',
			action: 'Tambahkan minimal satu produk aktif di Katalog Produk.',
		},
		{
			id: 'whatsapp', label: 'WhatsApp Business tersedia', hint: 'Nomor WhatsApp usaha terisi', type: 'auto',
			ok: !!business?.whatsapp,
			reason: 'Nomor WhatsApp usaha belum diisi.',
			action: 'Isi nomor WhatsApp di Profil Usaha.',
		},
		{
			id: 'maps', label: 'Google Maps terdaftar atau sedang diverifikasi', hint: 'Status Google Business Profile', type: 'auto',
			ok: mapsOk,
			reason: 'Google Maps belum didaftarkan.',
			action: 'Mulai pendaftaran Google Business Profile di halaman Google Maps.',
		},
		{
			id: 'website', label: 'Website usaha dapat dibuka', hint: 'Website siap atau terbit', type: 'auto',
			ok: websiteOk,
			reason: 'Website belum siap.',
			action: 'Periksa kesiapan website di halaman Website Saya.',
		},
		{
			id: 'marketplace', label: 'Minimal satu kanal marketplace tersedia', hint: 'Instagram, TikTok, atau Shopee', type: 'auto',
			ok: hasMarketplace,
			reason: 'Belum ada kanal marketplace.',
			action: 'Isi minimal satu tautan Instagram, TikTok, atau Shopee di Profil Usaha.',
		},
		{
			id: 'offer_practice', label: 'Sudah melakukan praktik penawaran', hint: 'Unggah bukti praktik menawarkan produk', type: 'evidence',
			ok: hasEvidence,
			reason: 'Bukti praktik penawaran belum diunggah.',
			action: 'Unggah foto/screenshot praktik menawarkan produk pada pengajuan naik level.',
		},
		{
			id: 'first_transaction', label: 'Mengunggah bukti transaksi pertama atau validasi pasar', hint: 'Foto transaksi / bukti minat pembeli', type: 'evidence',
			ok: hasEvidence,
			reason: 'Bukti transaksi pertama belum diunggah.',
			action: 'Unggah foto transaksi pertama atau bukti minat pembeli pada pengajuan naik level.',
		},
	];
	return list;
}

/** Apakah seluruh syarat auto terpenuhi (prasyarat mengajukan verifikasi). */
export function autoRequirementsMet(reqs: RequirementStatus[]): boolean {
	return reqs.filter((r) => r.type === 'auto').every((r) => r.ok);
}

export function requirementProgress(reqs: RequirementStatus[]): number {
	if (reqs.length === 0) return 0;
	const done = reqs.filter((r) => r.ok).length;
	return Math.round((done / reqs.length) * 100);
}

export const LEVEL_LABEL = {
	not_submitted: 'Belum diajukan',
	pending: 'Menunggu verifikasi',
	approved: 'Disetujui',
	rejected: 'Ditolak',
} as const;

export function levelTitle(level: number): string {
	return levelDef(level)?.title ?? `Level ${level}`;
}
