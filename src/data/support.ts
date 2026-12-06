// Definisi kategori dan status tiket bantuan Tahap 4.
// Data statis — hanya tiket (support_tickets) yang tersimpan.

export interface TicketCategory {
	id: string;
	label: string;
}

export const TICKET_CATEGORIES: TicketCategory[] = [
	{ id: 'pendaftaran-peserta', label: 'Pendaftaran peserta' },
	{ id: 'kendala-akun', label: 'Kendala akun' },
	{ id: 'materi-tugas', label: 'Materi dan tugas' },
	{ id: 'website-usaha', label: 'Website usaha' },
	{ id: 'google-maps', label: 'Google Maps' },
	{ id: 'katalog-marketplace', label: 'Katalog atau marketplace' },
	{ id: 'pengajuan-layanan', label: 'Pengajuan layanan' },
	{ id: 'event', label: 'Event' },
	{ id: 'menjadi-mentor', label: 'Menjadi mentor' },
	{ id: 'menjadi-mitra', label: 'Menjadi mitra produk' },
	{ id: 'kerja-sama-masjid', label: 'Kerja sama masjid' },
	{ id: 'sponsorship', label: 'Sponsorship/dukungan' },
	{ id: 'pengaduan', label: 'Pengaduan' },
	{ id: 'lainnya', label: 'Lainnya' },
];

export const TICKET_CATEGORY_MAP: Record<string, TicketCategory> = Object.fromEntries(
	TICKET_CATEGORIES.map((c) => [c.id, c]),
);

export function ticketCategoryLabel(id: string): string {
	return TICKET_CATEGORY_MAP[id]?.label || id;
}

export const TICKET_STATUS_LABEL: Record<string, string> = {
	baru: 'Baru',
	diperiksa: 'Diperiksa',
	perlu_info: 'Perlu Informasi',
	ditugaskan: 'Ditugaskan',
	selesai: 'Selesai',
	ditutup: 'Ditutup',
};

export const TICKET_STATUS_ORDER: string[] = [
	'baru',
	'diperiksa',
	'perlu_info',
	'ditugaskan',
	'selesai',
	'ditutup',
];

export const TICKET_PRIORITY_LABEL: Record<string, string> = {
	normal: 'Normal',
	tinggi: 'Tinggi',
	mendesak: 'Mendesak',
};

export const TICKET_STATUS_TONE: Record<string, string> = {
	baru: 'ax-tone ax-tone-info',
	diperiksa: 'ax-tone ax-tone-info',
	perlu_info: 'ax-tone ax-tone-warning',
	ditugaskan: 'ax-tone ax-tone-info',
	selesai: 'ax-tone ax-tone-success',
	ditutup: 'ax-tone ax-tone-neutral',
};
