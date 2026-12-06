// Definisi 3 Level perjalanan peserta Masjid Muzaki.
// Level 1 aktif. Level 2 & 3 "Segera Hadir" sampai peserta lulus & diverifikasi.

export type RequirementType = 'auto' | 'evidence';

export interface Requirement {
	id: string;
	label: string;
	hint: string;
	type: RequirementType;
}

export interface LevelDef {
	level: number;
	slug: string;
	title: string;
	tagline: string;
	goal: string;
	requirements: Requirement[];
}

export const LEVELS: LevelDef[] = [
	{
		level: 1,
		slug: 'mulai-berjualan',
		title: 'Mulai Berjualan',
		tagline: 'Pilih produk, bangun kanal, peroleh transaksi pertama.',
		goal: 'Memilih produk, membangun kanal penjualan, dan memperoleh transaksi pertama.',
		requirements: [
			{ id: 'profile', label: 'Profil peserta lengkap (min. 80%)', hint: 'Data dasar & persetujuan penggunaan data', type: 'auto' },
			{ id: 'business', label: 'Profil usaha selesai', hint: 'Nama, deskripsi, produk utama terisi', type: 'auto' },
			{ id: 'product', label: 'Minimal satu produk aktif', hint: 'Katalog memiliki produk berstatus aktif', type: 'auto' },
			{ id: 'whatsapp', label: 'WhatsApp Business tersedia', hint: 'Nomor WhatsApp usaha terisi', type: 'auto' },
			{ id: 'maps', label: 'Google Maps terdaftar atau sedang diverifikasi', hint: 'Status Google Business Profile', type: 'auto' },
			{ id: 'website', label: 'Website usaha dapat dibuka', hint: 'Website siap atau terbit', type: 'auto' },
			{ id: 'marketplace', label: 'Minimal satu kanal marketplace tersedia', hint: 'Instagram, TikTok, atau Shopee', type: 'auto' },
			{ id: 'offer_practice', label: 'Sudah melakukan praktik penawaran', hint: 'Unggah bukti praktik menawarkan produk', type: 'evidence' },
			{ id: 'first_transaction', label: 'Mengunggah bukti transaksi pertama atau validasi pasar', hint: 'Foto transaksi / bukti minat pembeli', type: 'evidence' },
		],
	},
	{
		level: 2,
		slug: 'tumbuh-tersistem',
		title: 'Tumbuh & Tersistem',
		tagline: 'Penjualan berulang, pembukuan, SOP, operasional tertata.',
		goal: 'Penjualan berulang, pembukuan, SOP, dan operasional yang tertata.',
		requirements: [],
	},
	{
		level: 3,
		slug: 'bermitra-berdampak',
		title: 'Bermitra & Berdampak',
		tagline: 'Kemitraan, pengembangan usaha, kontribusi jamaah, jadi muzaki.',
		goal: 'Kemitraan, pengembangan usaha, kontribusi kepada jamaah, dan perjalanan menjadi muzaki.',
		requirements: [],
	},
];

export const MAX_LEVEL = LEVELS[LEVELS.length - 1].level;

export function levelDef(level: number): LevelDef | undefined {
	return LEVELS.find((l) => l.level === level);
}

export function nextLevel(level: number): LevelDef | undefined {
	return levelDef(level + 1);
}
