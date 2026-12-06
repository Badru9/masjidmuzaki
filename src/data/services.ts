// Definisi 9 Layanan Usaha Program Masjid Muzaki.
// Data statis — tidak disimpan di database. Hanya pengajuan (service_requests)
// yang tersimpan. Layanan Kemitraan & Permodalan Syariah bersifat pemeriksaan
// kesiapan + rujukan, bukan penghimpunan dana/investasi/transaksi modal.

export type ServiceStatus = 'active' | 'coming_soon' | 'interest';
export type PricingType = 'free' | 'subsidized' | 'barter' | 'paid' | 'interest';
export type ExecutorType = 'internal' | 'partner';

export interface ServiceDef {
	id: string;
	name: string;
	category: string;
	targetLevel: string;
	problem: string;
	scope: string[];
	requirements: string[];
	pricing: string;
	pricingType: PricingType;
	executor: ExecutorType;
	executorNote: string;
	estimate: string;
	status: ServiceStatus;
}

export const SERVICES: ServiceDef[] = [
	{
		id: 'klinik-mulai-berjualan',
		name: 'Klinik Mulai Berjualan',
		category: 'Awal Berjualan',
		targetLevel: 'Level 1',
		problem:
			'Belum pernah menjual, bingung mulai dari mana, atau sudah punya produk tapi belum ada pembeli pertama.',
		scope: [
			'Memilih produk yang paling siap dijual',
			'Menentukan harga jual pertama yang masuk akal',
			'Latihan menawarkan kepada pembeli pertama',
			'Mencatat transaksi pertama',
		],
		requirements: [
			'Peserta aktif Program Masjid Muzaki',
			'Sudah memiliki minimal satu produk di katalog',
		],
		pricing: 'Gratis — termasuk program',
		pricingType: 'free',
		executor: 'internal',
		executorNote: 'Dilakukan oleh mentor internal program',
		estimate: '1–2 minggu',
		status: 'active',
	},
	{
		id: 'rumah-digital-usaha',
		name: 'Rumah Digital Usaha',
		category: 'Website Usaha',
		targetLevel: 'Level 1',
		problem:
			'Usaha belum punya rumah digital sendiri, sulit ditemukan pembeli, atau hanya bergantung marketplace.',
		scope: [
			'Menyiapkan profil usaha publik',
			'Mengajukan publikasi website usaha',
			'Pemeriksaan kesiapan website',
			'Panduan berbagi tautan usaha',
		],
		requirements: [
			'Profil usaha lengkap (nama, deskripsi, produk utama)',
			'Minimal satu produk aktif',
		],
		pricing: 'Gratis — termasuk program',
		pricingType: 'free',
		executor: 'internal',
		executorNote: 'Dilakukan oleh tim internal program',
		estimate: '1–3 minggu',
		status: 'active',
	},
	{
		id: 'marketplace-katalog',
		name: 'Marketplace & Katalog',
		category: 'Katalog Produk',
		targetLevel: 'Level 1–2',
		problem:
			'Produk belum tertata, belum masuk marketplace, atau katalog masih berantakan.',
		scope: [
			'Merapikan katalog produk',
			'Impor/ekspor katalog',
			'Panduan mendaftar ke marketplace',
			'Penataan foto dan deskripsi produk',
		],
		requirements: [
			'Sudah memiliki katalog produk',
			'Nomor WhatsApp usaha terisi',
		],
		pricing: 'Gratis — termasuk program',
		pricingType: 'free',
		executor: 'internal',
		executorNote: 'Dilakukan oleh tim internal program',
		estimate: '1–2 minggu',
		status: 'active',
	},
	{
		id: 'pemasaran-digital-ai',
		name: 'Pemasaran Digital & AI',
		category: 'Pemasaran',
		targetLevel: 'Level 2',
		problem:
			'Sudah jualan tapi belum paham cara promosi online, atau ingin pakai AI untuk membantu konten penjualan.',
		scope: [
			'Dasar pemasaran digital untuk seller',
			'Penggunaan Asisten AI Seller',
			'Ide konten penjualan sederhana',
			'Panduan kanal marketplace (Instagram/TikTok/Shopee)',
		],
		requirements: [
			'Sudah pernah melakukan transaksi pertama',
			'Minimal satu kanal marketplace terisi',
		],
		pricing: 'Gratis — termasuk program',
		pricingType: 'free',
		executor: 'internal',
		executorNote: 'Dilakukan oleh mentor internal program',
		estimate: '2–3 minggu',
		status: 'active',
	},
	{
		id: 'legalitas-halal-perizinan',
		name: 'Legalitas, Halal & Perizinan',
		category: 'Legalitas',
		targetLevel: 'Level 2–3',
		problem:
			'Usaha belum berbadan hukum, produk belum bersertifikat halal, atau belum tahu izin yang diperlukan.',
		scope: [
			'Pemeriksaan kesiapan legalitas',
			'Panduan alur sertifikasi halal',
			'Rujukan ke mitra perizinan',
			'Checklist dokumen dasar',
		],
		requirements: [
			'Usaha sudah memiliki produk jualan',
			'Bersedia menyiapkan dokumen dasar',
		],
		pricing: 'Subsidi / berbayar melalui mitra',
		pricingType: 'subsidized',
		executor: 'partner',
		executorNote: 'Dirujuk ke mitra perizinan/sertifikasi',
		estimate: '4–8 minggu',
		status: 'coming_soon',
	},
	{
		id: 'klinik-keuangan-pajak',
		name: 'Klinik Keuangan & Pajak',
		category: 'Keuangan',
		targetLevel: 'Level 2–3',
		problem:
			'Uang usaha dan pribadi masih tercampur, belum catat keuangan, atau belum paham kewajiban pajak.',
		scope: [
			'Pemisahan uang usaha dan pribadi',
			'Dasar pencatatan keuangan sederhana',
			'Pengenalan kewajiban pajak seller',
			'Rujukan ke mitra pembukuan',
		],
		requirements: [
			'Sudah memiliki transaksi penjualan',
			'Bersedia mencatat keuangan usaha',
		],
		pricing: 'Subsidi / berbayar melalui mitra',
		pricingType: 'subsidized',
		executor: 'partner',
		executorNote: 'Dirujuk ke mitra keuangan/pajak',
		estimate: '3–6 minggu',
		status: 'coming_soon',
	},
	{
		id: 'operasional-sop-sistem',
		name: 'Operasional, SOP & Sistem',
		category: 'Operasional',
		targetLevel: 'Level 3',
		problem:
			'Usaha mulai tumbuh tapi operasional masih manual, tidak ada SOP, atau sulit dijalankan orang lain.',
		scope: [
			'Penyusunan SOP dasar',
			'Sistem pesan & stok sederhana',
			'Panduan delegasi tugas',
			'Rujukan alat operasional',
		],
		requirements: [
			'Usaha sudah konsisten berjualan',
			'Punya minimal 1 orang yang membantu operasional (ataui bersedia)',
		],
		pricing: 'Barter waktu / berbayar melalui mitra',
		pricingType: 'barter',
		executor: 'partner',
		executorNote: 'Dirujuk ke mitra operasional',
		estimate: '4–8 minggu',
		status: 'interest',
	},
	{
		id: 'mentoring-bedah-usaha',
		name: 'Mentoring & Bedah Usaha',
		category: 'Mentoring',
		targetLevel: 'Level 2–3',
		problem:
			'Usaha mentok, penjualan tidak naik, atau butuh pendampingan langsung untuk menemukan akar masalah.',
		scope: [
			'Sesi bedah usaha 1-on-1',
			'Identifikasi penghambat pertumbuhan',
			'Rencana aksi 30 hari',
			'Pendampingan mentor',
		],
		requirements: [
			'Sudah menyelesaikan minimal 1 modul praktik',
			'Bersedia membuka data usaha untuk ditinjau',
		],
		pricing: 'Gratis — termasuk program (terbatas)',
		pricingType: 'free',
		executor: 'internal',
		executorNote: 'Dilakukan oleh mentor internal program',
		estimate: '2–4 minggu',
		status: 'active',
	},
	{
		id: 'kemitraan-permodalan-syariah',
		name: 'Kemitraan & Permodalan Syariah',
		category: 'Permodalan',
		targetLevel: 'Level 3',
		problem:
			'Usaha siap berkembang tapi belum yakin kesiapan permodalan, atau butuh arah akses modal syariah.',
		scope: [
			'Pemeriksaan kesiapan permodalan',
			'Penilaian kelayakan dasar usaha',
			'Rujukan ke mitra pembiayaan syariah',
			'Panduan dokumen pengajuan',
		],
		requirements: [
			'Usaha sudah konsisten dan tercatat keuangannya',
			'Bersedia mengikuti pemeriksaan kesiapan',
		],
		pricing: 'Gratis — pemeriksaan kesiapan & rujukan',
		pricingType: 'interest',
		executor: 'partner',
		executorNote:
			'Hanya pemeriksaan kesiapan + rujukan. Bukan penghimpunan dana, investasi, janji imbal hasil, atau transaksi modal.',
		estimate: '2–4 minggu',
		status: 'interest',
	},
];

export const SERVICE_MAP: Record<string, ServiceDef> = Object.fromEntries(
	SERVICES.map((s) => [s.id, s]),
);

export function getService(id: string): ServiceDef | undefined {
	return SERVICE_MAP[id];
}

export const SERVICE_STATUS_LABEL: Record<ServiceStatus, string> = {
	active: 'Aktif saat pilot',
	coming_soon: 'Segera Hadir',
	interest: 'Daftar Minat',
};

export const REQUEST_STATUS_LABEL: Record<string, string> = {
	submitted: 'Diajukan',
	reviewed: 'Diperiksa',
	needs_data: 'Perlu Data',
	scheduled: 'Dijadwalkan',
	in_progress: 'Dikerjakan',
	completed: 'Selesai',
	rejected: 'Ditolak',
};

export const REQUEST_STATUS_ORDER: string[] = [
	'submitted',
	'reviewed',
	'needs_data',
	'scheduled',
	'in_progress',
	'completed',
	'rejected',
];
