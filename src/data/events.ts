// Definisi kategori event praktik Program Masjid Muzaki.

export interface EventCategory {
	id: string;
	name: string;
	short: string;
}

export const EVENT_CATEGORIES: EventCategory[] = [
	{ id: 'mabit-cuan', name: 'Mabit Cuan & Praktik Bersama', short: 'Mabit Cuan' },
	{ id: 'klinik-mulai-jual', name: 'Klinik Mulai Jual', short: 'Klinik Mulai Jual' },
	{ id: 'klinik-rumah-digital', name: 'Klinik Rumah Digital', short: 'Klinik Rumah Digital' },
	{ id: 'workshop-marketplace', name: 'Workshop Marketplace', short: 'Workshop Marketplace' },
	{ id: 'workshop-ai-seller', name: 'Workshop AI Seller', short: 'Workshop AI Seller' },
	{ id: 'bedah-usaha', name: 'Bedah Usaha Jamaah', short: 'Bedah Usaha' },
	{ id: 'klinik-keuangan-legal', name: 'Klinik Keuangan & Legal', short: 'Klinik Keuangan' },
	{ id: 'temu-usaha', name: 'Temu Usaha Jamaah', short: 'Temu Usaha' },
	{ id: 'bazar-uji-pasar', name: 'Bazar & Uji Pasar', short: 'Bazar' },
	{ id: 'wisuda-naik-level', name: 'Wisuda Naik Level', short: 'Wisuda' },
];

export function categoryLabel(id: string): string {
	return EVENT_CATEGORIES.find((c) => c.id === id)?.name ?? id;
}

export function categoryShort(id: string): string {
	return EVENT_CATEGORIES.find((c) => c.id === id)?.short ?? id;
}

export const EVENT_STATUS_LABEL: Record<string, string> = {
	draft: 'Draf',
	published: 'Dibuka',
	ongoing: 'Berlangsung',
	completed: 'Selesai',
	cancelled: 'Dibatalkan',
};

export const REG_STATUS_LABEL: Record<string, string> = {
	registered: 'Terdaftar',
	confirmed: 'Dikonfirmasi',
	checked_in: 'Sudah check-in',
	cancelled: 'Dibatalkan',
	waitlist: 'Daftar tunggu',
	no_show: 'Tidak hadir',
	completed: 'Selesai',
};

export const EVIDENCE_STATUS_LABEL: Record<string, string> = {
	not_submitted: 'Belum diunggah',
	pending: 'Menunggu verifikasi',
	approved: 'Disetujui',
	rejected: 'Perlu diperbaiki',
};

export const PRICING_LABEL: Record<string, string> = {
	free: 'Gratis',
	paid: 'Berbayar',
	barter: 'Barter waktu',
};

export const TARGET_LEVEL_LABEL: Record<string, string> = {
	'1': 'Level 1',
	'2': 'Level 2',
	'3': 'Level 3',
	all: 'Semua level',
};
