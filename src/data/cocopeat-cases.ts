/**
 * Studi kasus pembelajaran Cocopeat.id — contoh jawaban Tugas Akhir per modul.
 *
 * SELURUH ISI ADALAH ILUSTRASI PEMBELAJARAN YANG BELUM DIVERIFIKASI.
 * Jangan digunakan sebagai informasi resmi PT Sabut Kelapa Indonesia.
 * Banner peringatan dan catatan penutup ditampilkan oleh komponen bersama.
 */

export type CaseBlock =
	| { type: 'heading'; text: string }
	| { type: 'paragraph'; text: string }
	| { type: 'bullets'; items: string[] }
	| { type: 'quote'; text: string }
	| { type: 'label'; text: string }
	| { type: 'table'; caption?: string; columns: string[]; rows: string[][] };

export interface CocopeatCase {
	sectionTitle: string;
	blocks: CaseBlock[];
}

export const cocopeatCases: Record<string, CocopeatCase> = {
	'fundamental-seller': {
		sectionTitle: 'Contoh: Satu Produk Pertama Cocopeat.id',
		blocks: [
			{ type: 'heading', text: 'Produk' },
			{ type: 'paragraph', text: 'Cocopeat Blok 1 Kg.' },
			{ type: 'heading', text: 'Deskripsi' },
			{ type: 'paragraph', text: 'Media tanam dari sabut kelapa pilihan, dipadatkan menjadi blok ringkas. Contoh proses mencantumkan pencucian dan penurunan kadar tanin/garam, tetapi spesifikasi proses perlu dikonfirmasi pemilik. Setelah direndam, contoh estimasi pengembangan menjadi ±8–9 liter; hasil dapat berbeda tergantung kepadatan dan proses perendaman.' },
			{ type: 'heading', text: 'Calon Pembeli' },
			{ type: 'bullets', items: [
				'Pelaku urban farming rumahan, penghobi tanaman hias dan sayur pot/polybag, umumnya membeli 1–2 blok.',
				'Toko pertanian, kios sarana produksi tani, serta jaringan stokis Petani Kota yang membeli rutin dalam jumlah grosir.',
			] },
			{ type: 'heading', text: 'Contoh Penawaran' },
			{ type: 'quote', text: 'Cocopeat Blok 1 Kg by Cocopeat.id — media tanam sabut kelapa yang diproses agar lebih bersih dan praktis digunakan. Tinggal direndam dan contoh estimasinya mengembang menjadi ±8–9 liter. Cocok untuk mulai berkebun di rumah maupun sebagai produk jual ulang toko pertanian.' },
			{ type: 'label', text: 'Contoh redaksi — klaim produk perlu verifikasi.' },
		],
	},
	'legal-seller': {
		sectionTitle: 'Contoh: Kartu Legal Seller dan Kebijakan Usaha',
		blocks: [
			{ type: 'heading', text: 'Identitas Pemilik & Usaha' },
			{ type: 'bullets', items: [
				'Nama pemilik: Ahmad Tabrizi.',
				'Nama usaha/brand: PT Sabut Kelapa Indonesia — brand dagang Cocopeat.id.',
				'Status merek: Status merek belum dikonfirmasi. Lakukan pemeriksaan resmi melalui PDKI sebelum digunakan sebagai klaim.',
				'Status NIB: Belum dicantumkan — menunggu konfirmasi pemilik.',
			] },
			{ type: 'heading', text: 'Deskripsi Produk Contoh' },
			{ type: 'paragraph', text: 'Cocopeat blok tersedia dalam contoh ukuran 1 kg, 2 kg, dan 5 kg. Bahan sabut kelapa pilihan. Contoh proses mencantumkan washing & buffering untuk menurunkan kadar garam dan tanin, namun perlu konfirmasi. Kadar air maksimal ±20% merupakan contoh target spesifikasi, bukan hasil uji resmi. Contoh kemasan karung press/plastik segel sesuai berat label.' },
			{ type: 'heading', text: 'Kebijakan Pemesanan' },
			{ type: 'paragraph', text: 'Retail — transfer/QRIS di muka sebelum diproses. Grosir minimal 50 pcs — PO + DP 50%, pelunasan sebelum barang dikirim.' },
			{ type: 'heading', text: 'Kebijakan Pengiriman' },
			{ type: 'paragraph', text: 'Retail — ekspedisi reguler, estimasi 2–5 hari. Grosir — armada/cargo untuk partai besar, estimasi disepakati per PO.' },
			{ type: 'heading', text: 'Kebijakan Komplain/Retur' },
			{ type: 'paragraph', text: 'Komplain kualitas seperti basah berlebih, kemasan rusak, atau berat kurang disertai foto maksimal 2×24 jam setelah diterima. Penggantian/refund diproses maksimal 1×24 jam setelah konfirmasi.' },
			{ type: 'heading', text: 'Komitmen Etika' },
			{ type: 'quote', text: 'Kami tidak melebih-lebihkan klaim produk. Apa yang tertulis pada label adalah yang dikirim, termasuk berat dan kondisi aktual.' },
			{ type: 'label', text: 'Contoh kebijakan — belum menjadi kebijakan resmi perusahaan.' },
		],
	},
	'finance': {
		sectionTitle: 'Contoh: Perhitungan Harga dan Keuntungan',
		blocks: [
			{ type: 'label', text: 'SELURUH ANGKA PADA TABEL INI ADALAH SIMULASI PEMBELAJARAN, BUKAN DATA KEUANGAN RESMI PERUSAHAAN.' },
			{ type: 'table', columns: ['Varian', 'Bahan & Proses', 'Kemasan', 'Operasional', 'Total Modal', 'Retail', 'Grosir min. 50 pcs', 'Laba Retail', 'Laba Grosir', 'Harga Minimum'], rows: [
				['1 kg', 'Rp3.000', 'Rp1.000', 'Rp1.500', 'Rp5.500', 'Rp15.000', 'Rp11.000', 'Rp9.500 (±63%)', 'Rp5.500 (±50%)', 'Rp7.000'],
				['2 kg', 'Rp5.500', 'Rp1.500', 'Rp2.000', 'Rp9.000', 'Rp25.000', 'Rp18.000', 'Rp16.000 (±64%)', 'Rp9.000 (±50%)', 'Rp11.500'],
				['5 kg', 'Rp12.500', 'Rp2.500', 'Rp3.500', 'Rp18.500', 'Rp55.000', 'Rp40.000', 'Rp36.500 (±66%)', 'Rp21.500 (±54%)', 'Rp23.000'],
			] },
			{ type: 'heading', text: 'Aturan Pisah Uang' },
			{ type: 'paragraph', text: 'Semua pemasukan masuk rekening usaha terlebih dahulu, bukan rekening pribadi. Owner mengambil profit/gaji pada jadwal tetap, misalnya akhir bulan, bukan kapan saja ketika kas tersedia.' },
		],
	},
	'operasional': {
		sectionTitle: 'Contoh: SOP Pesanan Pertama',
		blocks: [
			{ type: 'heading', text: 'Alur Pesanan' },
			{ type: 'bullets', items: [
				'1. Pembeli memilih varian di website atau menghubungi WhatsApp Business.',
				'2. Admin mengonfirmasi stok dan total tagihan.',
				'3. Pembeli membayar: QRIS/transfer/COD area tertentu untuk retail; PO + DP untuk grosir.',
				'4. Admin memeriksa mutasi dan memperbarui status menjadi “Lunas”.',
				'5. Tim gudang packing sesuai jumlah/varian dan menjalankan checklist.',
				'6. Retail dikirim melalui ekspedisi reguler; grosir melalui armada/cargo.',
				'7. Nomor resi dikirim melalui WhatsApp.',
				'8. Follow-up H+2 setelah estimasi sampai untuk meminta ulasan.',
			] },
			{ type: 'heading', text: 'Checklist Packing' },
			{ type: 'bullets', items: [
				'Label dan jumlah sesuai.',
				'Timbang ulang.',
				'Kemasan tidak bocor/robek.',
				'Sertakan kartu garansi kualitas.',
				'Foto paket sebelum dikirim.',
			] },
			{ type: 'heading', text: 'Template Komplain' },
			{ type: 'quote', text: 'Mohon maaf atas ketidaknyamanannya, Kak [Nama]. Boleh kirim foto produk yang diterima? Kami cek dan proses penggantian/refund sesuai kondisi produk, maksimal 1×24 jam.' },
			{ type: 'heading', text: 'Template Ulasan' },
			{ type: 'quote', text: 'Terima kasih sudah berbelanja di Cocopeat.id, Kak [Nama]! Jika berkenan, boleh berbagi pengalaman belanja dan hasil tanamnya di kolom ulasan atau DM kami? Agar makin banyak orang yang terbantu.' },
		],
	},
	'sales-marketing': {
		sectionTitle: 'Contoh: Kanal Penjualan Pertama',
		blocks: [
			{ type: 'heading', text: 'Profil WhatsApp Business Contoh' },
			{ type: 'bullets', items: [
				'Nama: Cocopeat.id by PT Sabut Kelapa Indonesia.',
				'Deskripsi: Media tanam cocopeat — contoh varian blok 1/2/5 kg, untuk urban farming rumahan maupun grosir toko pertanian.',
				'Jam operasional contoh: Senin–Sabtu, 08.00–17.00 WIB.',
				'Alamat: Contoh alamat operasional Kelapa Gading, Jakarta Utara — perlu konfirmasi sebelum dipublikasikan.',
			] },
			{ type: 'heading', text: 'Katalog Ilustrasi' },
			{ type: 'bullets', items: [
				'1 Kg Rp15.000 — contoh untuk pemula, estimasi kebutuhan 3–4 pot perlu verifikasi.',
				'2 Kg Rp25.000 — contoh pilihan untuk kebun rumah lebih luas.',
				'5 Kg Rp55.000 retail; contoh grosir mulai 50 pcs.',
			] },
			{ type: 'heading', text: 'Draft WhatsApp' },
			{ type: 'quote', text: 'Halo, Kak! Kenalkan Cocopeat.id — media tanam dari sabut kelapa pilihan, diproses agar lebih bersih dan praktis digunakan. Tersedia contoh ukuran 1/2/5 kg, untuk mulai berkebun di rumah atau dijual kembali di toko. Mau melihat ukuran yang mana, Kak?' },
			{ type: 'heading', text: 'Hero Website' },
			{ type: 'quote', text: 'Cocopeat.id — Media Tanam Sabut Kelapa untuk Urban Farming & Grosir. Praktis, ramah lingkungan, dan dirancang untuk pengiriman ke berbagai wilayah Indonesia.' },
			{ type: 'heading', text: 'Status Kanal Contoh' },
			{ type: 'bullets', items: [
				'Website cocopeat.id: status belum dikonfirmasi; perlu pengecekan kondisi aktual.',
				'Google Business Profile: belum diklaim aktif. Rekomendasi nama “Cocopeat.id — Produksi Media Tanam Sabut Kelapa”, setelah alamat diverifikasi.',
				'Shopee/TikTok Shop: belum diklaim aktif. Rekomendasi mengaktifkan minimal satu kanal setelah data dikonfirmasi.',
			] },
		],
	},
	'sistem': {
		sectionTitle: 'Contoh: Sistem Kerja Cocopeat.id',
		blocks: [
			{ type: 'heading', text: 'Checklist Harian' },
			{ type: 'bullets', items: [
				'Pagi — cek stok bahan baku; cek pesanan WA/web/marketplace; cek jadwal produksi.',
				'Sore — update produksi selesai; update stok jadi; balas chat tertunda; catat kiriman esok hari.',
			] },
			{ type: 'heading', text: 'Pencatatan 3 Tab' },
			{ type: 'bullets', items: [
				'Pesanan: tanggal, pembeli, varian & jumlah, harga, status bayar, status kirim.',
				'Stok: tanggal, bahan masuk, produksi jadi, stok akhir per varian.',
				'Keuangan: pemasukan, pengeluaran, kategori, saldo usaha.',
			] },
			{ type: 'heading', text: 'Evaluasi Mingguan' },
			{ type: 'paragraph', text: '30 menit, contoh Jumat sore: review pesanan; pengeluaran vs pemasukan; varian terlaris dan paling lambat; tutup dengan satu keputusan aksi minggu berikutnya.' },
			{ type: 'heading', text: 'Pemanfaatan AI' },
			{ type: 'bullets', items: [
				'Membuat draft balasan chat, selalu direview sebelum dikirim.',
				'Membantu caption/konten promosi mingguan.',
				'Membantu membaca data pesanan dan memberi rekomendasi waktu produksi batch.',
			] },
			{ type: 'heading', text: 'Batasan' },
			{ type: 'paragraph', text: 'AI bukan pengganti pemeriksaan fisik kualitas produk dan bukan pengambil keputusan harga besar. Keputusan akhir tetap manual oleh owner.' },
		],
	},
};

export const BANNER_TEXT =
	'CONTOH PEMBELAJARAN — BELUM DIVERIFIKASI\nStudi kasus Cocopeat.id ini digunakan untuk membantu peserta memahami bentuk hasil Tugas Akhir. Harga, biaya, status NIB, legalitas merek, alamat operasional, serta status website, Google Business Profile, dan marketplace masih berupa ilustrasi. Jangan digunakan sebagai informasi resmi PT Sabut Kelapa Indonesia sebelum diverifikasi dan disetujui pemilik.';

export const FOOTER_NOTE =
	'Jangan menyalin contoh ini sebagai jawaban Anda. Sesuaikan dengan kondisi nyata usaha Anda.';
