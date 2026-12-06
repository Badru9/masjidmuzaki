export interface PromptCard {
	slug: string;
	title: string;
	purpose: string;
	dataNeeded: string[];
	template: string;
	example: string;
}

export const promptCards: PromptCard[] = [
	{
		slug: 'calon-pembeli',
		title: 'Menentukan calon pembeli',
		purpose: 'Memahami siapa pembeli produkmu dan apa masalah mereka.',
		dataNeeded: ['Nama produk', 'Harga', 'Satu manfaat utama produk'],
		template: `Anda asisten seller. Bantu saya mengenal calon pembeli produk ini.

Nama usaha: [isi]
Produk: [isi]
Harga: [isi]
Manfaat utama: [isi]

Tugas: jelaskan siapa calon pembeli yang paling mungkin, masalah mereka, dan mengapa produk ini membantu. Buat 3 contoh profil pembeli sederhana.`,
		example: 'Produk: keripik pisang Rp15.000. Calon pembeli: ibu muda yang mencari camilan sehat untuk anak.',
	},
	{
		slug: 'deskripsi-produk',
		title: 'Membuat deskripsi produk',
		purpose: 'Membuat deskripsi produk yang jelas dan menarik.',
		dataNeeded: ['Nama produk', 'Manfaat', 'Harga', 'Bahan atau bahan baku'],
		template: `Anda asisten seller. Buatkan deskripsi produk untuk dijual online.

Nama usaha: [isi]
Produk: [isi]
Manfaat: [isi]
Harga: [isi]
Bahan: [isi]

Tugas: buat judul produk, deskripsi singkat (2 kalimat), dan deskripsi lengkap (1 paragraf). Gunakan bahasa sederhana. Jangan membuat klaim yang tidak terbukti.`,
		example: 'Produk: madu murni. Judul: Madu Murni Sumbawa 250ml — Manis Alami Tanpa Campuran.',
	},
	{
		slug: 'penawaran-whatsapp',
		title: 'Membuat pesan penawaran WhatsApp',
		purpose: 'Membuat pesan penawaran singkat untuk dikirim via WhatsApp.',
		dataNeeded: ['Nama produk', 'Harga', 'Manfaat utama', 'Nama usaha'],
		template: `Anda asisten seller. Buatkan pesan penawaran WhatsApp yang sopan dan singkat.

Nama usaha: [isi]
Produk: [isi]
Harga: [isi]
Manfaat: [isi]

Tugas: buat 2 versi pesan penawaran WhatsApp (versi singkat dan versi lengkap). Sertakan ajakan membalas. Maksimal 5 baris per versi.`,
		example: 'Assalamu\'alaikum, kami menjual madu murni 250ml seharga Rp45.000. Baik untuk kesehatan keluarga. Mau pesan?',
	},
	{
		slug: 'balasan-pelanggan',
		title: 'Membuat balasan pertanyaan pelanggan',
		purpose: 'Menyiapkan balaban untuk pertanyaan pelanggan yang sering muncul.',
		dataNeeded: ['Nama produk', 'Harga', 'Cara pemesanan', 'Ongkir'],
		template: `Anda asisten seller. Bantu menjawab pertanyaan pelanggan.

Nama usaha: [isi]
Produk: [isi]
Harga: [isi]
Cara pesan: [isi]
Ongkir: [isi]

Pertanyaan pelanggan: [tempel pertanyaan di sini]

Tugas: buat balaban yang sopan, jelas, dan singkat. Maksimal 4 baris.`,
		example: 'Pelanggan: Berapa harganya? Jawab: Harga Rp15.000 per pack. Bisa pesan sekarang, tinggal balas pesan ini ya.',
	},
	{
		slug: 'ide-konten',
		title: 'Membuat ide konten tujuh hari',
		purpose: 'Membuat rencana konten tujuh hari untuk media sosial.',
		dataNeeded: ['Nama usaha', 'Produk utama', 'Satu keunggulan', 'Target pembeli'],
		template: `Anda asisten seller. Buatkan ide konten 7 hari untuk media sosial.

Nama usaha: [isi]
Produk: [isi]
Keunggulan: [isi]
Target pembeli: [isi]

Tugas: buat 7 ide konten (satu per hari). Setiap ide berisi: tema, jenis konten (foto/video/caption), dan satu kalimat caption. Jangan janji berlebihan.`,
		example: 'Hari 1: Perkenalkan produk. Hari 2: Manfaat produk. Hari 3: Testimoni. Hari 4: Cara pesan.',
	},
	{
		slug: 'sop-pesanan',
		title: 'Membuat SOP pesanan',
		purpose: 'Membuat langkah standar menerima sampai mengirim pesanan.',
		dataNeeded: ['Nama usaha', 'Cara pembayaran', 'Jasa kirim', 'Wilayah'],
		template: `Anda asisten seller. Buatkan SOP pesanan sederhana.

Nama usaha: [isi]
Cara pembayaran: [isi]
Jasa kirim: [isi]
Wilayah: [isi]

Tugas: buat langkah dari pesanan masuk sampai pesanan diterima pembeli. Buat dalam bentuk daftar. Sertakan siapa yang mengerjakan setiap langkah.`,
		example: '1. Pesanan masuk. 2. Konfirmasi stok. 3. Konfirmasi pembayaran. 4. Kemas. 5. Kirim. 6. Kirim resi. 7. Konfirmasi diterima.',
	},
	{
		slug: 'komponen-harga',
		title: 'Menghitung komponen harga',
		purpose: 'Memahami komponen biaya dan menentukan harga jual.',
		dataNeeded: ['Modal produk', 'Biaya kemasan', 'Biaya marketplace', 'Biaya promosi'],
		template: `Anda asisten seller. Bantu menghitung komponen harga.

Modal produk: [isi]
Biaya kemasan: [isi]
Biaya marketplace: [isi]
Biaya promosi: [isi]

Tugas: hitung total biaya, sarankan harga jual dengan margin 20-30%, dan hitung laba per produk. Jelaskan dengan angka.`,
		example: 'Modal Rp10.000 + kemasan Rp2.000 + marketplace Rp1.500 = Rp13.500. Harga jual Rp18.000, laba Rp4.500.',
	},
	{
		slug: 'evaluasi-mingguan',
		title: 'Mengevaluasi penjualan mingguan',
		purpose: 'Mengevaluasi hasil penjualan satu minggu dan menyusun langkah berikutnya.',
		dataNeeded: ['Jumlah pesanan', 'Total pendapatan', 'Total laba', 'Produk terlaris'],
		template: `Anda asisten seller. Bantu evaluasi penjualan minggu ini.

Jumlah pesanan: [isi]
Total pendapatan: [isi]
Total laba: [isi]
Produk terlaris: [isi]

Tugas: buat ringkasan hasil, 3 hal yang berjalan baik, 3 hal yang perlu diperbaiki, dan 3 langkah untuk minggu depan.`,
		example: 'Pesanan 10, pendapatan Rp150.000, laba Rp30.000. Baik: respons cepat. Perbaiki: foto kurang jelas. Langkah: perbaiki foto, tawarkan ulang.',
	},
];
