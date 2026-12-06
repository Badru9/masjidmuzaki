export interface Lesson {
	slug: string;
	title: string;
	duration: string;
	summary: string;
	steps: string[];
	example: string;
	mistakes: string[];
	evidence: string;
}

export interface Module {
	slug: string;
	title: string;
	duration: string;
	output: string;
	goal: string;
	lessons: Lesson[];
}

export const modules: Module[] = [
	{
		slug: 'fundamental-seller',
		title: 'Fundamental Seller',
		duration: '60 menit',
		output: 'Satu Produk Pertama Saya',
		goal: 'Peserta memahami bahwa seller membantu mempertemukan produk dengan pembeli dan tidak harus memproduksi barang sendiri.',
		lessons: [
			{
				slug: 'apa-itu-seller-online',
				title: 'Apa itu seller online?',
				duration: '10 menit',
				summary: 'Seller online adalah orang yang menjual produk melalui internet. Seller tidak harus membuat produk sendiri — cukup mempertemukan produk dengan pembeli.',
				steps: ['Baca ringkasan di atas', 'Tulis pengertian seller online dengan bahasamu sendiri'],
				example: 'Ibu Aminah menjual keripik pisang buatan tetangganya lewat WhatsApp. Ia tidak membuat keripik, tetapi ia seller.',
				mistakes: ['Merasa harus punya produk sendiri dulu sebelum mulai jualan', 'Menunggu modal besar sebelum mencoba'],
				evidence: 'Tulisan pengertian seller online versimu.',
			},
			{
				slug: 'jenis-seller',
				title: 'Seller, reseller, dropshipper, affiliate, dan makelar online',
				duration: '12 menit',
				summary: 'Ada beberapa cara menjadi seller: menjual produk sendiri, menjual produk orang lain (reseller), menjual tanpa stok (dropship), mengarahkan pembeli (affiliate), atau mempertemukan penjual dan pembeli (makelar).',
				steps: ['Baca lima jenis seller di atas', 'Tandai jenis seller yang paling cocok untukmu saat ini', 'Tulis alasan memilihnya'],
				example: 'Kamu punya tetangga pembuat kue. Kamu bisa jadi reseller: jual kuenya, kamu ambil selisih harga.',
				mistakes: ['Mencoba semua jenis sekaligus', 'Memilih dropship tanpa memeriksa kualitas produk'],
				evidence: 'Jenis seller yang dipilih beserta alasannya.',
			},
			{
				slug: 'memilih-produk',
				title: 'Memilih satu produk untuk mulai dijual',
				duration: '12 menit',
				summary: 'Mulailah dari satu produk saja. Pilih produk yang kamu kenal, mudah didapat, dan dibutuhkan orang di sekitarmu.',
				steps: ['Tulis 3 produk yang kamu kenal baik', 'Pilih satu produk utama', 'Tulis alasan memilih produk tersebut'],
				example: 'Kamu sering memasak. Pilih satu jenis camilan yang kamu bisa jelaskan bahannya dengan jujur.',
				mistakes: ['Memilih produk hanya karena tren', 'Memilih produk yang tidak kamu kenal'],
				evidence: 'Nama produk terpilih dan alasan memilihnya.',
			},
			{
				slug: 'calon-pembeli',
				title: 'Menentukan calon pembeli',
				duration: '12 menit',
				summary: 'Calon pembeli adalah orang yang punya masalah dan produkmu bisa membantu. Semakin jelas calon pembelinya, semakin mudah menawarkan.',
				steps: ['Tulis siapa calon pembeli produkmu', 'Tulis masalah yang mereka hadapi', 'Tulis manfaat produk untuk mereka'],
				example: 'Produk: keripik pisang. Calon pembeli: ibu muda di lingkungan rumah. Masalah: mencari camilan anak yang murah.',
				mistakes: ['Menargetkan semua orang', 'Tidak menulis masalah calon pembeli'],
				evidence: 'Profil calon pembeli, masalah, dan manfaat produk.',
			},
			{
				slug: 'penawaran-sederhana',
				title: 'Membuat penawaran sederhana',
				duration: '14 menit',
				summary: 'Penawaran sederhana berisi: produk, untuk siapa, manfaat, dan harga. Satu kalimat yang jelas lebih baik daripada banyak kalimat yang membingungkan.',
				steps: ['Tulis kalimat penawaran pertamamu', 'Gunakan pola: produk + untuk siapa + manfaat + harga', 'Baca ulang, pastikan jelas'],
				example: 'Keripik pisang renyah untuk camilan anak, Rp15.000 per pack. Pesan hari ini, dikirim besok.',
				mistakes: ['Menawarkan tanpa menyebut harga', 'Menjanjikan hal yang tidak bisa dipenuhi'],
				evidence: 'Kalimat penawaran pertama.',
			},
		],
	},
	{
		slug: 'legal-seller',
		title: 'Legal Seller',
		duration: '60 menit',
		output: 'Kartu Legal Seller',
		goal: 'Peserta memahami legalitas dasar dan kejujuran dalam penjualan.',
		lessons: [
			{
				slug: 'identitas-usaha',
				title: 'Identitas pribadi dan identitas usaha',
				duration: '10 menit',
				summary: 'Identitas pribadi adalah dirimu. Identitas usaha adalah wajah usahamu di depan pembeli: nama, logo, dan cara dihubungi. Keduanya harus konsisten di semua kanal.',
				steps: ['Tulis nama lengkapmu', 'Tulis nama usaha yang kamu pilih', 'Pastikan nama usaha sama di semua kanal'],
				example: 'Nama usaha "Dapur Umi" dipakai sama di WhatsApp, Shopee, dan website.',
				mistakes: ['Memakai nama berbeda di setiap kanal', 'Memakai nama yang sudah dipakai usaha lain di kota yang sama'],
				evidence: 'Nama usaha dan identitas yang sudah konsisten.',
			},
			{
				slug: 'nama-usaha-merek',
				title: 'Nama usaha dan merek',
				duration: '10 menit',
				summary: 'Nama usaha yang baik mudah diingat, mudah diucapkan, dan tidak menyesatkan. Sebelum memakai nama, periksa apakah sudah dipakai pihak lain.',
				steps: ['Tulis 3 kandidat nama usaha', 'Periksa nama di mesin pencari', 'Pilih satu nama final'],
				example: 'Cari "Dapur Umi" di Google. Jika sudah ada toko besar dengan nama itu, ganti nama.',
				mistakes: ['Memakai nama merek terkenal dengan sedikit perubahan', 'Tidak memeriksa nama di mesin pencari'],
				evidence: 'Nama usaha final hasil pemeriksaan.',
			},
			{
				slug: 'nib-dan-legalitas',
				title: 'NIB dan legalitas dasar usaha',
				duration: '12 menit',
				summary: 'NIB (Nomor Induk Berusaha) adalah identitas resmi usaha di Indonesia. Pendaftaran dilakukan melalui OSS (Online Single Submission). Program ini membantu kamu mempersiapkan data, tetapi pendaftaran resmi kamu lakukan sendiri di layanan pemerintah.',
				steps: ['Baca ringkasan NIB di atas', 'Buka portal OSS untuk melihat persyaratan', 'Tulis dokumen yang sudah dan belum kamu miliki'],
				example: 'Dokumen yang biasanya disiapkan: KTP, NPWP (jika ada), dan deskripsi kegiatan usaha.',
				mistakes: ['Menganggap mengikuti program otomatis memberi NIB', 'Membayar pihak yang menjanjikan NIB instan tanpa cek resmi'],
				evidence: 'Daftar dokumen persiapan NIB milikmu.',
			},
			{
				slug: 'informasi-produk-jujur',
				title: 'Informasi produk yang jujur',
				duration: '10 menit',
				summary: 'Tulis produk apa adanya: bahan, ukuran, berat, kondisi. Kejujuran menjaga pembeli kembali dan melindungimu dari komplain.',
				steps: ['Tulis deskripsi satu produkmu', 'Sebutkan bahan atau isi', 'Sebutkan ukuran atau berat', 'Sebutkan kondisi (baru, buatan sendiri, dsb.)'],
				example: 'Madu murni 250ml, tanpa campuran gula, dikemas botol kaca.',
				mistakes: ['Menulis "paling murah" atau "nomor satu" tanpa bukti', 'Menyembunyikan cacat produk'],
				evidence: 'Deskripsi produk jujur.',
			},
			{
				slug: 'kebijakan-usaha',
				title: 'Kebijakan pemesanan, pembayaran, pengiriman, komplain, dan pengembalian',
				duration: '10 menit',
				summary: 'Kebijakan adalah aturan main yang kamu umumkan sejak awal: cara pesan, cara bayar, cara kirim, dan apa yang terjadi jika pembeli kecewa.',
				steps: ['Tulis kebijakan pemesanan sederhana (3 kalimat)', 'Tulis kebijakan komplain sederhana (3 kalimat)', 'Simpan untuk dipakai di website dan WhatsApp'],
				example: 'Pemesanan: pesan sebelum jam 15.00 dikirim hari yang sama. Komplain: laporkan maksimal 2 hari setelah barang diterima, kami ganti atau kembalikan dana.',
				mistakes: ['Tidak menulis kebijakan sama sekali', 'Janji pengembalian dana tanpa batas waktu'],
				evidence: 'Kebijakan pemesanan dan komplain.',
			},
			{
				slug: 'etika-berdagang',
				title: 'Etika berdagang dan larangan klaim palsu',
				duration: '8 menit',
				summary: 'Jangan mengklaim produk menyembuhkan penyakit, bersertifikat, atau halal tanpa bukti. Etika menjaga usahamu bertahan lama.',
				steps: ['Baca ringkasan di atas', 'Periksa deskripsi produkmu, hapus klaim tanpa bukti', 'Tulis satu komitmen kejujuran usahamu'],
				example: 'Ganti "menyembuhkan diabetes" menjadi "pendamping pola makan sehat".',
				mistakes: ['Klaim medis tanpa izin', 'Klaim halal tanpa sertifikat', 'Testimoni palsu'],
				evidence: 'Checklist kesiapan legal terisi.',
			},
		],
	},
	{
		slug: 'finance',
		title: 'Finance',
		duration: '75 menit',
		output: 'Lembar biaya, harga & target penjualan',
		goal: 'Peserta dapat menentukan harga jual dan mengetahui keuntungan sebenarnya.',
		lessons: [
			{
				slug: 'modal-produk',
				title: 'Modal produk',
				duration: '8 menit',
				summary: 'Modal adalah uang yang kamu keluarkan untuk mendapat satu produk siap jual. Modal hanya boleh dilihat olehmu dan admin.',
				steps: ['Tulis harga beli satu produk dari pemasok', 'Tambahkan biaya kemasan', 'Simpan angka ini sebagai modal pokok'],
				example: 'Keripik Rp10.000 + kemasan Rp2.000 = modal Rp12.000.',
				mistakes: ['Lupa menghitung kemasan', 'Menghitung modal dari harga jual'],
				evidence: 'Angka modal pokok produkmu.',
			},
			{
				slug: 'biaya-tambahan',
				title: 'Biaya kemasan, admin marketplace, dan promosi',
				duration: '10 menit',
				summary: 'Setiap penjualan punya biaya tambahan: kemasan, potongan marketplace, biaya promosi. Hitung semuanya agar tidak rugi diam-diam.',
				steps: ['Tulis biaya kemasan per produk', 'Tulis potongan marketplace per produk', 'Tulis biaya promosi per produk'],
				example: 'Kemasan Rp2.000, potongan Shopee Rp1.500, promosi Rp500. Total biaya tambahan Rp4.000.',
				mistakes: ['Menganggap potongan marketplace kecil dan mengabaikannya', 'Tidak menghitung biaya promosi'],
				evidence: 'Daftar biaya tambahan per produk.',
			},
			{
				slug: 'ongkos-operasional',
				title: 'Ongkos operasional',
				duration: '8 menit',
				summary: 'Ongkos operasional adalah biaya yang tetap keluar walaupun tidak ada penjualan: transportasi, pulsa, internet. Bagi ongkos ini ke setiap produk.',
				steps: ['Tulis ongkos bulanan (transport, pulsa, internet)', 'Bagi dengan target produk terjual per bulan', 'Tulis hasilnya sebagai ongkos per produk'],
				example: 'Ongkos bulanan Rp100.000, target 100 produk. Ongkos per produk Rp1.000.',
				mistakes: ['Tidak menghitung ongkos tetap sama sekali', 'Menghitung ongkos dua kali'],
				evidence: 'Ongkos operasional per produk.',
			},
			{
				slug: 'harga-jual',
				title: 'Harga jual',
				duration: '10 menit',
				summary: 'Harga jual = total biaya + laba yang kamu inginkan. Jangan asal ikut harga tetangga tanpa menghitung biayamu sendiri.',
				steps: ['Jumlahkan semua biaya per produk', 'Tentukan laba per produk yang kamu inginkan', 'Tulis harga jual'],
				example: 'Total biaya Rp16.000, laba diinginkan Rp4.000. Harga jual Rp20.000.',
				mistakes: ['Menetapkan harga di bawah biaya', 'Ikut harga pesaing tanpa tahu biayanya'],
				evidence: 'Harga jual produkmu.',
			},
			{
				slug: 'laba',
				title: 'Laba kotor dan laba bersih',
				duration: '10 menit',
				summary: 'Laba kotor = harga jual − modal. Laba bersih = harga jual − semua biaya. Laba bersih adalah uang yang benar-benar masuk kantongmu.',
				steps: ['Hitung laba kotor', 'Hitung laba bersih', 'Tulis keduanya'],
				example: 'Harga jual Rp20.000. Laba kotor Rp8.000, laba bersih setelah semua biaya Rp4.000.',
				mistakes: ['Menganggap laba kotor sebagai uang yang didapat', 'Lupa biaya promosi'],
				evidence: 'Angka laba kotor dan laba bersih.',
			},
			{
				slug: 'uang-usaha-pribadi',
				title: 'Memisahkan uang usaha dan uang pribadi',
				duration: '9 menit',
				summary: 'Pisahkan tempat uang usaha dan uang pribadi sejak hari pertama. Ini membuat kamu tahu usaha untung atau rugi.',
				steps: ['Pilih satu tempat untuk uang usaha (dompet, rekening, atau amplop)', 'Tulis aturanmu kapan boleh mengambil uang usaha', 'Catat setiap kali uang keluar-masuk'],
				example: 'Semua hasil jualan masuk rekening usaha. Setiap Minggu, 50% laba dipindahkan ke uang pribadi.',
				mistakes: ['Mencampur uang jualan dengan belanja harian', 'Mengambil modal untuk kebutuhan pribadi'],
				evidence: 'Aturan pemisahan uang usahamu.',
			},
			{
				slug: 'harga-minimum',
				title: 'Harga minimum yang tidak boleh dilanggar',
				duration: '10 menit',
				summary: 'Harga minimum adalah batas terendah harga jual agar kamu tidak rugi. Tulis angka ini dan jangan jual di bawahnya, apa pun alasannya.',
				steps: ['Jumlahkan semua biaya per produk', 'Tulis harga minimum (= total biaya)', 'Simpan dan ingat angka ini'],
				example: 'Total biaya Rp16.000. Harga minimum Rp16.000. Jika pembeli menawar Rp15.000, tolak dengan sopan.',
				mistakes: ['Menjual di bawah harga minimum karena kasihan', 'Mengubah harga minimum tanpa hitung ulang'],
				evidence: 'Angka harga minimum produkmu.',
			},
		],
	},
	{
		slug: 'operasional',
		title: 'Operasional',
		duration: '60 menit',
		output: 'SOP Pesanan Pertama Saya',
		goal: 'Peserta mampu menerima dan menyelesaikan pesanan dengan tertib.',
		lessons: [
			{
				slug: 'alur-pesanan',
				title: 'Alur pesanan masuk',
				duration: '8 menit',
				summary: 'Alur pesanan: pesanan masuk → konfirmasi → pembayaran → kemas → kirim → konfirmasi diterima. Tulis alur ini agar tidak ada langkah terlewat.',
				steps: ['Tulis alur pesananmu dari awal sampai akhir', 'Tandai langkah yang paling sering terlewat', 'Tempel di tempat yang mudah dilihat'],
				example: '1. Pesan masuk → 2. Cek stok → 3. Konfirmasi harga & ongkir → 4. Bayar → 5. Kemas → 6. Kirim → 7. Kirim resi → 8. Konfirmasi diterima.',
				mistakes: ['Mengirim barang sebelum pembayaran jelas', 'Lupa konfirmasi penerimaan'],
				evidence: 'Alur pesanan tertulis.',
			},
			{
				slug: 'konfirmasi-pembayaran',
				title: 'Konfirmasi pembayaran',
				duration: '7 menit',
				summary: 'Setiap pembayaran harus dikonfirmasi sebelum barang dikirim. Simpan bukti transfer dan kabari pembeli bahwa pembayaran diterima.',
				steps: ['Tulis template konfirmasi pembayaran', 'Tentukan berapa lama kamu cek pembayaran', 'Simpan template di catatan ponselmu'],
				example: 'Baik Kak, pembayaran Rp20.000 sudah kami terima. Pesanan diproses hari ini.',
				mistakes: ['Mengirim barang hanya karena pembeli bilang sudah bayar', 'Tidak menyimpan bukti transfer'],
				evidence: 'Template konfirmasi pembayaran.',
			},
			{
				slug: 'pencatatan-pesanan',
				title: 'Pencatatan pesanan',
				duration: '8 menit',
				summary: 'Catat setiap pesanan di satu tempat: nama pembeli, produk, jumlah, total, alamat, dan status. Pencatatan rapi mencegah pesanan hilang.',
				steps: ['Buat format catatan pesanan', 'Isi dengan satu contoh pesanan', 'Tentukan di mana catatan disimpan (buku, ponsel, atau spreadsheet)'],
				example: 'Kolom catatan: tanggal, nama, produk, jumlah, total, alamat, status, resi.',
				mistakes: ['Mencatat di banyak tempat yang berbeda', 'Mengandalkan ingatan'],
				evidence: 'Format pencatatan pesanan.',
			},
			{
				slug: 'pengemasan',
				title: 'Pengemasan',
				duration: '8 menit',
				summary: 'Kemasan melindungi produk dan membentuk kesan pertama. Buat checklist pengemasan agar tidak ada yang tertinggal.',
				steps: ['Buat checklist pengemasan', 'Tentukan bahan kemasan yang dipakai', 'Uji kemasan dengan satu produk'],
				example: 'Checklist: produk sesuai pesanan, sudah bersih, dibungkus bubble wrap, label alamat lengkap, kartu ucapan terima kasih.',
				mistakes: ['Kemasan terlalu tipis sehingga produk rusak', 'Lupa mengecek jumlah sebelum bungkus'],
				evidence: 'Checklist pengemasan.',
			},
			{
				slug: 'pengiriman',
				title: 'Pengiriman',
				duration: '7 menit',
				summary: 'Pilih jasa kirim yang cocok untuk produkmu. Kabari pembeli bahwa paket sudah diserahkan ke kurir.',
				steps: ['Tulis jasa kirim yang kamu pakai', 'Tulis template informasi pengiriman', 'Tentukan jadwal serah paket ke kurir'],
				example: 'Baik Kak, paket sudah kami serahkan ke kurir. Estimasi tiba 2-3 hari. Terima kasih.',
				mistakes: ['Tidak memberi tahu pembeli bahwa paket sudah dikirim', 'Memilih jasa kirim termurah tanpa cek keamanan'],
				evidence: 'Template informasi pengiriman.',
			},
			{
				slug: 'nomor-resi',
				title: 'Nomor resi',
				duration: '6 menit',
				summary: 'Resi adalah bukti pengiriman. Kirim resi ke pembeli dan simpan salinannya sampai paket diterima.',
				steps: ['Tulis cara kamu mengirim resi ke pembeli', 'Tentukan di mana kamu menyimpan salinan resi'],
				example: 'Resi dikirim via WhatsApp, salinan disimpan di folder ponsel per bulan.',
				mistakes: ['Resi dikirim tapi tidak disimpan', 'Resi salah ketik'],
				evidence: 'Cara pengiriman dan penyimpanan resi.',
			},
			{
				slug: 'komplain',
				title: 'Penanganan komplain',
				duration: '8 menit',
				summary: 'Komplain adalah hal biasa. Tangani dengan tenang: dengarkan, minta maaf, tawarkan solusi. Tulis template agar kamu tidak panik saat itu terjadi.',
				steps: ['Tulis template penanganan komplain', 'Tentukan batas waktu balasan komplain', 'Tentukan solusi yang kamu tawarkan (ganti, kembali, atau refund)'],
				example: 'Maaf Kak produknya pecah. Boleh kirim foto? Kami ganti produk baru besok tanpa biaya.',
				mistakes: ['Membalas komplain dengan emosi', 'Mengabaikan komplain sampai pembeli marah'],
				evidence: 'Template penanganan komplain.',
			},
			{
				slug: 'ulasan',
				title: 'Meminta ulasan pelanggan',
				duration: '8 menit',
				summary: 'Ulasan membantu pembeli berikutnya percaya padamu. Minta ulasan dengan sopan setelah paket diterima.',
				steps: ['Tulis template permintaan ulasan', 'Tentukan kapan kamu mengirimkannya (setelah paket diterima)'],
				example: 'Alhamdulillah paketnya sudah diterima. Jika berkenan, boleh bantu beri ulasan? Terima kasih banyak.',
				mistakes: ['Memaksa pembeli memberi bintang lima', 'Membeli ulasan palsu'],
				evidence: 'Template permintaan ulasan.',
			},
		],
	},
	{
		slug: 'sales-marketing',
		title: 'Sales & Marketing',
		duration: '90 menit',
		output: 'Kanal penjualan & rencana promosi tujuh hari',
		goal: 'Peserta memiliki kanal penjualan dan mampu menawarkan produk. Website dan Google Maps adalah aset utama; WhatsApp adalah kanal komunikasi dan penutupan penjualan; media sosial dan marketplace adalah kanal pendukung. Peserta tidak harus membuka semua kanal sekaligus.',
		lessons: [
			{
				slug: 'whatsapp-business',
				title: 'Membuat profil WhatsApp Business',
				duration: '10 menit',
				summary: 'WhatsApp Business gratis dan cocok untuk seller pemula. Lengkapi profil: nama usaha, foto, deskripsi, jam kerja, dan alamat.',
				steps: ['Unduh aplikasi WhatsApp Business', 'Isi nama usaha, foto, dan deskripsi', 'Atur jam kerja dan alamat', 'Simpan nomor ini sebagai kanal resmi usahamu'],
				example: 'Nama: Dapur Umi. Deskripsi: Camilan sehat buatan rumah. Jam: 08.00-20.00.',
				mistakes: ['Memakai foto pribadi yang tidak jelas', 'Tidak mengisi jam kerja'],
				evidence: 'Tangkapan layar profil WhatsApp Business.',
			},
			{
				slug: 'katalog-whatsapp',
				title: 'Membuat katalog WhatsApp',
				duration: '10 menit',
				summary: 'Katalog WhatsApp memudahkan pembeli melihat produk tanpa harus bertanya satu per satu. Unggah foto, nama, dan harga setiap produk.',
				steps: ['Buka menu Katalog di WhatsApp Business', 'Tambahkan satu produk: foto, nama, harga, deskripsi', 'Pastikan harga sama dengan katalog website'],
				example: 'Produk: Keripik Pisang 100gr, Rp15.000. Foto: produk di atas meja putih dengan cahaya siang.',
				mistakes: ['Harga di WhatsApp berbeda dengan website', 'Foto produk gelap atau buram'],
				evidence: 'Tangkapan layar katalog WhatsApp.',
			},
			{
				slug: 'deskripsi-produk',
				title: 'Menulis deskripsi produk',
				duration: '10 menit',
				summary: 'Deskripsi produk menjawab: apa, untuk siapa, apa manfaatnya, dan berapa harganya. Tulis dengan bahasa sederhana.',
				steps: ['Pilih satu produk utama', 'Tulis deskripsi: apa, untuk siapa, manfaat, harga', 'Baca ulang, hapus kata yang tidak perlu'],
				example: 'Keripik pisang renyah untuk camilan keluarga. Dibuat tanpa pengawet. Rp15.000 per pack 100gr.',
				mistakes: ['Deskripsi terlalu panjang dan bertele-tele', 'Tidak menyebut harga'],
				evidence: 'Deskripsi satu produk.',
			},
			{
				slug: 'foto-produk',
				title: 'Membuat foto produk sederhana',
				duration: '10 menit',
				summary: 'Foto produk cukup dengan ponsel: cahaya siang, latar bersih, produk jelas. Tambahkan foto detail bila perlu.',
				steps: ['Ambil foto produk di dekat jendela (cahaya siang)', 'Gunakan latar bersih (kertas atau kain polos)', 'Ambil 3 foto: utama, detail, kemasan', 'Pilih foto terbaik sebagai foto utama'],
				example: 'Foto keripik di atas kertas putih dekat jendela, jam 10 pagi, tanpa lampu tambahan.',
				mistakes: ['Memakai lampu kuning sehingga warna berubah', 'Latar berantakan'],
				evidence: 'Satu foto produk terbaik.',
			},
			{
				slug: 'penawaran',
				title: 'Membuat penawaran',
				duration: '8 menit',
				summary: 'Penawaran adalah pesan singkat yang menjelaskan produk, manfaat, dan ajakan membeli. Siapkan versi WhatsApp dan versi website.',
				steps: ['Tulis penawaran singkat untuk WhatsApp', 'Tulis penawaran untuk website', 'Simpan keduanya'],
				example: 'Camilan sehat untuk keluarga, dibuat hari ini, dikirim besok. Rp15.000/pack. Pesan sekarang.',
				mistakes: ['Penawaran tanpa ajakan membeli', 'Menawarkan terlalu banyak produk dalam satu pesan'],
				evidence: 'Pesan penawaran WhatsApp.',
			},
			{
				slug: 'tindak-lanjut',
				title: 'Menindaklanjuti calon pembeli',
				duration: '8 menit',
				summary: 'Calon pembeli yang bertanya tapi belum beli butuh ditindaklanjuti. Sapa dengan sopan, jangan menekan.',
				steps: ['Tulis template tindak lanjut', 'Tentukan jeda waktu menindaklanjuti (misal 1 hari)', 'Catat calon pembeli yang perlu disapa'],
				example: 'Kak, kemarin sempat tanya keripik kami. Masih berminat? Stok masih ada.',
				mistakes: ['Menindaklanjuti terlalu sering sampai mengganggu', 'Menindaklanjuti dengan nada menekan'],
				evidence: 'Template tindak lanjut.',
			},
			{
				slug: 'website-usaha',
				title: 'Website usaha sebagai rumah digital',
				duration: '12 menit',
				summary: 'Website adalah rumah digital usahamu: semua produk, kebijakan, dan kontak ada di satu alamat. Isi profil usaha dan publikasikan minimal satu produk.',
				steps: ['Buka Area Peserta → Profil Usaha', 'Lengkapi nama, deskripsi, WhatsApp, alamat', 'Buka Katalog Produk, tambahkan satu produk aktif', 'Ajukan publikasi website melalui Website Saya'],
				example: 'Profil usaha lengkap 100% + satu produk aktif = siap diajukan publikasi.',
				mistakes: ['Mengajukan publikasi dengan profil belum lengkap', 'Produk tanpa foto'],
				evidence: 'Website usaha dengan minimal satu produk aktif.',
			},
			{
				slug: 'google-business-profile',
				title: 'Persiapan Google Business Profile / Google Maps',
				duration: '10 menit',
				summary: 'Google Maps membantu pembeli sekitar menemukan usahamu. Siapkan datanya dulu; pendaftaran dilakukan di Google Business Profile jika usahamu memenuhi syarat lokasi atau wilayah layanan.',
				steps: ['Tulis nama usaha persis seperti di kanal lain', 'Tulis alamat atau wilayah layanan', 'Tulis nomor WhatsApp', 'Tulis jam buka', 'Simpan data ini untuk pendaftaran Google Business Profile'],
				example: 'Nama: Dapur Umi. Wilayah layanan: Kecamatan Sukamaju dan sekitarnya. Jam: 08.00-20.00.',
				mistakes: ['Alamat tidak lengkap', 'Nama usaha berbeda dengan kanal lain'],
				evidence: 'Data Google Business Profile siap daftar.',
			},
			{
				slug: 'shopee-seller',
				title: 'Membuat akun Shopee Seller',
				duration: '10 menit',
				summary: 'Shopee membantu menjangkau pembeli yang sudah terbiasa belanja di marketplace. Ikuti langkah resmi Shopee. Jangan mengalihkan transaksi Shopee ke luar Shopee — itu melanggar kebijakan mereka.',
				steps: ['Buka seller.shopee.co.id dan daftar', 'Verifikasi identitas sesuai petunjuk', 'Isi nama toko, alamat pickup, rekening', 'Unggah satu produk dengan SKU yang sama dengan katalog website', 'Catat status akunmu (sudah aktif / masih verifikasi)'],
				example: 'Status: akun Shopee Seller sudah aktif, satu produk terunggah dengan SKU KRP-001.',
				mistakes: ['Mengarahkan pembeli Shopee ke WhatsApp untuk transaksi (melanggar kebijakan)', 'SKU berbeda dengan katalog website'],
				evidence: 'Status akun Shopee Seller.',
			},
			{
				slug: 'tiktok-shop-seller',
				title: 'Membuat akun TikTok Shop Seller',
				duration: '10 menit',
				summary: 'TikTok Shop cocok jika kamu siap membuat konten video. Ikuti langkah resmi TikTok Shop Seller Center. Jangan mengalihkan transaksi TikTok Shop ke luar TikTok Shop.',
				steps: ['Buka TikTok Shop Seller Center dan daftar', 'Selesaikan verifikasi dokumen', 'Isi alamat gudang/pickup dan rekening', 'Unggah satu produk dengan SKU yang sama', 'Catat status akunmu'],
				example: 'Status: akun TikTok Shop masih menunggu verifikasi dokumen.',
				mistakes: ['Mengarahkan pembeli TikTok Shop ke luar platform (melanggar kebijakan)', 'Mengunggah produk tanpa foto jelas'],
				evidence: 'Status akun TikTok Shop Seller.',
			},
			{
				slug: 'mengarahkan-aman',
				title: 'Mengarahkan calon pembeli secara aman',
				duration: '8 menit',
				summary: 'Setiap platform punya aturan. Website dan WhatsApp milikmu bebas kamu kelola. Marketplace punya aturan sendiri — patuhi aturan masing-masing platform agar akunmu tidak kena sanksi.',
				steps: ['Tulis kanal mana yang jadi aset utamamu', 'Tulis aturan kanal pendukung yang harus kamu patuhi', 'Tulis cara mengarahkan pembeli antar kanal dengan aman'],
				example: 'Website → WhatsApp untuk tutup transaksi. Shopee → selesaikan di Shopee. TikTok Shop → selesaikan di TikTok Shop.',
				mistakes: ['Mengalihkan transaksi marketplace ke luar platform', 'Spam pesan promosi ke grup yang tidak mengizinkan'],
				evidence: 'Aturan pengarahan antar kanal tertulis.',
			},
		],
	},
	{
		slug: 'sistem',
		title: 'Sistem Bisnis & AI',
		duration: '75 menit',
		output: 'Sistem kerja seller & katalog portabel',
		goal: 'Peserta dapat menjalankan pekerjaan seller secara berulang dan menggunakan ChatGPT sebagai asisten.',
		lessons: [
			{
				slug: 'checklist-harian',
				title: 'Checklist harian seller',
				duration: '8 menit',
				summary: 'Checklist harian membuat pekerjaan seller ringan: cek pesan, cek pesanan, cek stok, posting satu konten, catat penjualan.',
				steps: ['Tulis checklist harianmu (5-7 butir)', 'Tentukan jam mengerjakannya', 'Tempel di tempat terlihat'],
				example: '1. Balas pesan pagi. 2. Cek pesanan. 3. Cek stok. 4. Posting 1 konten. 5. Catat penjualan.',
				mistakes: ['Checklist terlalu panjang sampai tidak dikerjakan', 'Tidak menentukan jam'],
				evidence: 'Checklist harian.',
			},
			{
				slug: 'catatan-calon-pembeli',
				title: 'Pencatatan calon pembeli',
				duration: '7 menit',
				summary: 'Catat setiap orang yang bertanya: nama, tanggal, produk yang ditanyakan, dan status. Calon pembeli adalah calon penjualan berikutnya.',
				steps: ['Buat format catatan calon pembeli', 'Isi dengan satu contoh', 'Tentukan jadwal menindaklanjuti'],
				example: 'Kolom: tanggal, nama, produk, status (baru bertanya / sudah ditawari / sudah beli).',
				mistakes: ['Tidak mencatat siapa yang pernah bertanya', 'Menindaklanjuti tanpa catatan sehingga menawar produk salah'],
				evidence: 'Format catatan calon pembeli.',
			},
			{
				slug: 'catatan-pesanan',
				title: 'Pencatatan pesanan',
				duration: '7 menit',
				summary: 'Pesananan dicatat rapi: tanggal, pembeli, produk, jumlah, total, status, resi. Ini sumber data evaluasi mingguanmu.',
				steps: ['Pastikan format pesanan dari modul Operasional siap', 'Isi dengan dua contoh pesanan', 'Tentukan jam harian memperbarui catatan'],
				example: 'Tanggal 5/3, Umi, keripik x2, Rp30.000, status: dikirim, resi JX123.',
				mistakes: ['Status pesanan tidak pernah diperbarui', 'Resi tidak dicatat'],
				evidence: 'Catatan pesanan terisi.',
			},
			{
				slug: 'catatan-stok',
				title: 'Pencatatan stok',
				duration: '7 menit',
				summary: 'Catat stok setiap produk: berapa yang ada, kapan harus belanja ulang. Stok habis mendadak membuat pembeli kabur.',
				steps: ['Tulis daftar produk dan jumlah stoknya', 'Tentukan batas stok minimum untuk belanja ulang', 'Tentukan jadwal cek stok'],
				example: 'Keripik: 20 pack. Batas minimum: 5 pack. Cek stok setiap Senin.',
				mistakes: ['Stok tidak dicatat sampai pesanan masuk dan barang tidak ada', 'Borong stok tanpa melihat penjualan'],
				evidence: 'Daftar stok dan batas minimum.',
			},
			{
				slug: 'evaluasi-mingguan',
				title: 'Evaluasi penjualan mingguan',
				duration: '10 menit',
				summary: 'Setiap minggu, hitung: jumlah pesanan, pendapatan, laba, produk terlaris. Lalu tentukan satu perbaikan untuk minggu depan.',
				steps: ['Hitung jumlah pesanan minggu ini', 'Hitung total pendapatan', 'Hitung total laba', 'Tentukan satu perbaikan minggu depan'],
				example: 'Minggu ini: 10 pesanan, Rp150.000 pendapatan, Rp30.000 laba. Perbaikan: perbaiki foto produk.',
				mistakes: ['Evaluasi tanpa angka', 'Evaluasi tanpa tindak lanjut'],
				evidence: 'Ringkasan evaluasi mingguan.',
			},
			{
				slug: 'dokumen-usaha',
				title: 'Penyimpanan dokumen usaha',
				duration: '6 menit',
				summary: 'Simpan dokumen usaha di satu tempat yang aman: foto KTP, bukti pembelian, catatan penjualan, dokumen legal. Jangan simpan di banyak tempat.',
				steps: ['Buat satu folder khusus dokumen usaha', 'Pindahkan semua dokumen usaha ke sana', 'Buat cadangan (backup) di satu tempat lain'],
				example: 'Folder "Usaha" di ponsel berisi subfolder: legal, pembelian, penjualan, foto produk.',
				mistakes: ['Dokumen tersebar di banyak aplikasi', 'Tidak punya cadangan'],
				evidence: 'Struktur folder dokumen usaha.',
			},
			{
				slug: 'bigseller-komplace',
				title: 'Kapan menggunakan BigSeller atau Komplace',
				duration: '7 menit',
				summary: 'BigSeller dan Komplace membantu mengelola pesanan dari banyak marketplace sekaligus. Gunakan saat pesanan sudah banyak dan manual mulai kewalahan — bukan di awal.',
				steps: ['Tulis berapa pesanan per hari yang membuatmu kewalahan', 'Tulis tugas apa yang paling menyita waktu', 'Tentukan kapan kamu akan mencoba alat bantu'],
				example: 'Jika pesanan sudah lebih dari 10 per hari dan pencatatan mulai telat, coba BigSeller.',
				mistakes: ['Memakai alat berbayar saat pesanan masih sedikit', 'Memakai alat tanpa paham pencatatan dasar'],
				evidence: 'Catatan kapan akan memakai alat bantu.',
			},
			{
				slug: 'mengenal-chatgpt',
				title: 'Mengenal ChatGPT sebagai asisten seller',
				duration: '8 menit',
				summary: 'ChatGPT adalah asisten yang membantu menulis, menghitung, dan menyusun. ChatGPT bukan pengganti kamu — keputusan tetap di tanganmu dan semua hasil harus diperiksa sebelum dipakai.',
				steps: ['Buka chatgpt.com dan buat akun jika belum ada', 'Coba satu prompt dari halaman Asisten AI Seller', 'Periksa hasilnya: apakah masuk akal dan jujur?'],
				example: 'Minta ChatGPT membuat deskripsi produk, lalu periksa apakah klaimnya jujur.',
				mistakes: ['Memakai hasil AI tanpa diperiksa', 'Menganggap AI selalu benar'],
				evidence: 'Satu hasil AI yang sudah kamu periksa.',
			},
			{
				slug: 'instruksi-jelas',
				title: 'Cara memberikan instruksi yang jelas',
				duration: '8 menit',
				summary: 'AI bekerja lebih baik jika instruksinya jelas: siapa kamu, produk apa, hasil apa yang kamu mau, dan batasannya apa.',
				steps: ['Baca pola prompt: konteks + tugas + bentuk hasil', 'Tulis satu prompt untuk kebutuhan usahamu', 'Bandingkan hasil prompt jelas vs tidak jelas'],
				example: 'Jelas: "Buat deskripsi keripik pisang 100gr Rp15.000 untuk ibu muda, maksimal 3 kalimat." Tidak jelas: "Bikin deskripsi dong."',
				mistakes: ['Prompt tanpa konteks usaha', 'Tidak menyebut bentuk hasil yang diinginkan'],
				evidence: 'Satu prompt jelas beserta hasilnya.',
			},
			{
				slug: 'ai-nama-profil',
				title: 'Membuat nama dan profil usaha',
				duration: '7 menit',
				summary: 'AI bisa membantu menyusun nama usaha dan deskripsi profil. Kamu yang memilih dan memeriksa.',
				steps: ['Gunakan prompt dari Asisten AI Seller', 'Minta 3 pilihan nama atau deskripsi', 'Pilih satu dan periksa kejujurannya'],
				example: 'AI menyarankan "Dapur Umi — camilan sehat buatan rumah". Periksa: apakah benar buatan rumah?',
				mistakes: ['Memakai nama AI tanpa periksa kemiripan dengan merek lain', 'Deskripsi AI berisi klaim berlebihan'],
				evidence: 'Nama atau deskripsi profil pilihanmu.',
			},
			{
				slug: 'ai-deskripsi-produk',
				title: 'Membuat deskripsi produk',
				duration: '7 menit',
				summary: 'AI membantu menulis deskripsi produk yang rapi. Selalu periksa kejujuran klaim sebelum dipakai.',
				steps: ['Gunakan prompt deskripsi produk', 'Periksa: bahan, harga, manfaat sudah benar?', 'Hapus klaim yang tidak terbukti'],
				example: 'AI menulis "menyehatkan" — ganti dengan "dibuat tanpa pengawet" jika itu faktanya.',
				mistakes: ['Menyalin hasil AI mentah-mentah', 'Klaim medis dari AI dipakai tanpa cek'],
				evidence: 'Deskripsi produk hasil AI yang sudah diperiksa.',
			},
			{
				slug: 'ai-balasan-whatsapp',
				title: 'Membuat balasan WhatsApp',
				duration: '7 menit',
				summary: 'AI membantu menyusun balaban WhatsApp yang sopan dan singkat. Periksa nada dan kejelasan sebelum dikirim.',
				steps: ['Gunakan prompt balasan pelanggan', 'Periksa: sopan? jelas? tidak menjanjikan hal aneh?', 'Simpan yang bagus sebagai template'],
				example: 'AI menulis balaban tawar harga. Periksa apakah masih di atas harga minimummu.',
				mistakes: ['Mengirim balaban AI tanpa baca', 'AI menjanjikan diskon yang tidak kamu setujui'],
				evidence: 'Balaban WhatsApp hasil AI yang sudah diperiksa.',
			},
			{
				slug: 'ai-ide-konten',
				title: 'Membuat ide konten',
				duration: '7 menit',
				summary: 'AI membantu membuat ide konten tujuh hari. Pilih yang paling mudah kamu kerjakan.',
				steps: ['Gunakan prompt ide konten', 'Pilih 3 ide yang paling realistis', 'Jadwalkan dalam checklist harianmu'],
				example: 'AI menyarankan video masak. Jika kamu tidak nyaman video, pilih ide foto produk.',
				mistakes: ['Membuat konten yang tidak sesuai kemampuanmu', 'Konten menjanjikan hal berlebihan'],
				evidence: 'Tiga ide konten terpilih.',
			},
			{
				slug: 'ai-sop',
				title: 'Membuat SOP',
				duration: '7 menit',
				summary: 'AI membantu menyusun SOP pesanan langkah demi langkah. Sesuaikan dengan keadaan usahamu.',
				steps: ['Gunakan prompt SOP pesanan', 'Sesuaikan langkah dengan usahamu', 'Simpan sebagai SOP resmi usahamu'],
				example: 'AI membuat 8 langkah SOP. Kamu hapus langkah yang tidak relevan, tambah langkah doa sebelum kemas.',
				mistakes: ['Memakai SOP AI mentah tanpa penyesuaian', 'SOP terlalu rumit untuk satu orang'],
				evidence: 'SOP hasil AI yang sudah disesuaikan.',
			},
			{
				slug: 'ai-analisis-penjualan',
				title: 'Menganalisis penjualan sederhana',
				duration: '8 menit',
				summary: 'AI bisa membantu membaca catatan penjualan dan menemukan pola. Kirim hanya data penjualan — bukan data pribadi pembeli.',
				steps: ['Siapkan catatan penjualan mingguan (tanpa nama lengkap pembeli)', 'Gunakan prompt evaluasi mingguan', 'Periksa saran AI: masuk akal untuk usahamu?'],
				example: 'Kirim: 10 pesanan, 150rb pendapatan, 30rb laba. AI menyarankan naikkan harga 10% — periksa dulu pasar.',
				mistakes: ['Mengirim data pribadi pembeli ke AI', 'Mengikuti saran AI tanpa cek pasar'],
				evidence: 'Satu analisis penjualan hasil AI.',
			},
			{
				slug: 'periksa-hasil-ai',
				title: 'Memeriksa hasil AI sebelum digunakan',
				duration: '7 menit',
				summary: 'Semua hasil AI wajib diperiksa manusia. Periksa: fakta benar? klaim jujur? bahasa sesuai gaya usahamu?',
				steps: ['Baca ulang hasil AI', 'Periksa setiap klaim faktual', 'Sesuaikan bahasa dengan gaya usahamu', 'Tulis kebiasaan memeriksa AI-mu'],
				example: 'AI menulis "100% organik" — hapus jika tidak punya sertifikat.',
				mistakes: ['Langsung pakai tanpa baca', 'Menganggap AI tidak pernah salah'],
				evidence: 'Kebiasaan pemeriksaan AI tertulis.',
			},
			{
				slug: 'larangan-data-ai',
				title: 'Larangan memasukkan data rahasia ke AI',
				duration: '7 menit',
				summary: 'Jangan pernah memasukkan password, API key, data pelanggan lengkap, atau data rahasia usaha ke AI. Data yang masuk ke AI dianggap keluar dari kendalimu.',
				steps: ['Tulis daftar data yang tidak boleh masuk ke AI', 'Simpan daftar ini di dokumen usahamu', 'Buat aturan: sebelum tempel data ke AI, cek daftar ini'],
				example: 'Dilarang: password, PIN, API key, alamat lengkap pembeli, nomor KTP pembeli.',
				mistakes: ['Menempel seluruh catatan pelanggan ke AI', 'Meminta AI mengingat password'],
				evidence: 'Daftar larangan data AI.',
			},
		],
	},
];

// ---------------------------------------------------------------------------
// Tugas Akhir Modul (module final tasks)
// ---------------------------------------------------------------------------
// Each module has exactly ONE final task that requires admin approval to
// complete the module. Regular lessons only need a saved worksheet to unlock
// the next lesson. Only the 6 final tasks go through admin review.
//
// Final tasks are stored in `lesson_submissions` with lesson = FINAL_TASK_LESSON.

export const FINAL_TASK_LESSON = 'tugas-akhir';

export interface FinalTask {
	title: string;
	summary: string;
	steps: string[];
	evidence: string;
}

export const finalTasks: Record<string, FinalTask> = {
	'fundamental-seller': {
		title: 'Satu Produk Pertama Saya',
		summary: 'Kumpulkan hasil seluruh pelajaran Fundamental Seller: pengertian seller, jenis seller, produk terpilih, calon pembeli, dan penawaran sederhana.',
		steps: [
			'Tuliskan produk pertama yang akan kamu jual',
			'Jelaskan jenis seller yang kamu pilih dan alasannya',
			'Tuliskan profil calon pembeli dan masalah mereka',
			'Tuliskan kalimat penawaran sederhana produkmu',
		],
		evidence: 'Satu dokumen berisi produk, jenis seller, calon pembeli, dan penawaran.',
	},
	'legal-seller': {
		title: 'Kartu Legal Seller dan Kebijakan Usaha',
		summary: 'Kumpulkan identitas usaha, pemeriksaan nama, daftar persiapan NIB, deskripsi produk jujur, kebijakan usaha, dan komitmen etika berdagang.',
		steps: [
			'Tuliskan nama usaha yang sudah diperiksa kemiripannya',
			'Tuliskan daftar dokumen persiapan NIB milikmu',
			'Tuliskan deskripsi produk yang jujur',
			'Tuliskan kebijakan pemesanan dan komplain',
			'Tuliskan komitmen etika berdagang usahamu',
		],
		evidence: 'Kartu Legal Seller berisi identitas, kebijakan, dan komitmen etika.',
	},
	'finance': {
		title: 'Perhitungan Harga dan Keuntungan Produk',
		summary: 'Kumpulkan modal, biaya tambahan, ongkos operasional, harga jual, laba, aturan pemisahan uang, dan harga minimum produkmu.',
		steps: [
			'Tuliskan modal pokok satu produk',
			'Tuliskan semua biaya tambahan per produk',
			'Tuliskan ongkos operasional per produk',
			'Tuliskan harga jual, laba kotor, dan laba bersih',
			'Tuliskan aturan pemisahan uang usaha dan pribadi',
			'Tuliskan harga minimum yang tidak boleh dilanggar',
		],
		evidence: 'Lembar perhitungan harga dan keuntungan produk.',
	},
	'operasional': {
		title: 'SOP Pesanan Pertama Saya',
		summary: 'Kumpulkan alur pesanan, konfirmasi pembayaran, format pencatatan, checklist pengemasan, template pengiriman, cara kirim resi, template komplain, dan template ulasan.',
		steps: [
			'Tuliskan alur pesanan dari awal sampai akhir',
			'Tuliskan template konfirmasi pembayaran',
			'Tuliskan format pencatatan pesanan',
			'Tuliskan checklist pengemasan',
			'Tuliskan template pengiriman dan cara kirim resi',
			'Tuliskan template komplain dan permintaan ulasan',
		],
		evidence: 'SOP Pesanan Pertama yang lengkap dan siap dipakai.',
	},
	'sales-marketing': {
		title: 'Kanal Penjualan Pertama Saya',
		summary: 'Kumpulkan profil WhatsApp Business, katalog, deskripsi produk, foto, penawaran, template tindak lanjut, status website, data Google Business Profile, dan status akun marketplace.',
		steps: [
			'Tuliskan status profil WhatsApp Business dan katalog',
			'Tuliskan deskripsi produk dan foto terbaik',
			'Tuliskan penawaran dan template tindak lanjut',
			'Tuliskan status website usahamu',
			'Tuliskan data Google Business Profile siap daftar',
			'Tuliskan status akun Shopee dan TikTok Shop',
		],
		evidence: 'Daftar kanal penjualan pertama dengan status masing-masing.',
	},
	'sistem': {
		title: 'Sistem Kerja Seller dan Pemanfaatan AI',
		summary: 'Kumpulkan checklist harian, format pencatatan, evaluasi mingguan, struktur dokumen, keputusan alat bantu, dan kebiasaan memeriksa hasil AI.',
		steps: [
			'Tuliskan checklist harian seller',
			'Tuliskan format pencatatan calon pembeli, pesanan, dan stok',
			'Tuliskan format evaluasi mingguan',
			'Tuliskan struktur folder dokumen usaha',
			'Tuliskan kapan akan memakai alat bantu seperti BigSeller',
			'Tuliskan kebiasaan memeriksa hasil AI dan daftar larangan data',
		],
		evidence: 'Sistem kerja seller dan catatan pemanfaatan AI.',
	},
};

export const sellerPrompt = `Anda adalah Agen Seller untuk usaha saya.
Nama usaha:
Produk utama:
Target pembeli:
Masalah pembeli:
Keunggulan produk:
Harga:
Wilayah layanan:
Gaya bahasa:
Tujuan pekerjaan:
Batasan:
Bentuk hasil:

Tugas Anda: bantu memahami pembeli, menyusun penawaran, membuat judul dan deskripsi produk, konten promosi, balasan pelanggan, evaluasi penjualan, dan rencana kerja berikutnya. Jangan membuat klaim yang tidak terbukti. Tanyakan data yang belum jelas. Semua hasil akan saya periksa sebelum diterbitkan.`;

export const allLessons = modules.flatMap((m) =>
	m.lessons.map((l) => ({ ...l, moduleSlug: m.slug, moduleTitle: m.title })),
);

export const totalLessonCount = allLessons.length;

export function findLesson(moduleSlug?: string, lessonSlug?: string) {
	const m = modules.find((x) => x.slug === moduleSlug);
	const l = m?.lessons.find((x) => x.slug === lessonSlug);
	return { module: m, lesson: l };
}

export function nextLesson(moduleSlug?: string, lessonSlug?: string) {
	let found = false;
	for (const m of modules) {
		for (const l of m.lessons) {
			if (found) return { module: m, lesson: l };
			if (m.slug === moduleSlug && l.slug === lessonSlug) found = true;
		}
	}
	return null;
}

export function prevLesson(moduleSlug?: string, lessonSlug?: string) {
	let prev: { module: Module; lesson: Lesson } | null = null;
	for (const m of modules) {
		for (const l of m.lessons) {
			if (m.slug === moduleSlug && l.slug === lessonSlug) return prev;
			prev = { module: m, lesson: l };
		}
	}
	return null;
}

// ---------------------------------------------------------------------------
// Progress helpers — single source of truth is `lesson_submissions`.
// ---------------------------------------------------------------------------

export interface SubmissionLike {
	[key: string]: any;
	module?: string;
	lesson?: string;
	status?: string;
}

export const allFinalTasks = modules.map((m) => ({
	moduleSlug: m.slug,
	moduleTitle: m.title,
	lesson: FINAL_TASK_LESSON,
	title: finalTasks[m.slug].title,
}));

export const totalFinalTasks = allFinalTasks.length;

/** A regular lesson is "done" (unlocks next) when a submission exists with any
 *  saved status (not just approved). Only final tasks require admin approval. */
export function lessonSaved(subs: SubmissionLike[], moduleSlug: string, lessonSlug: string): boolean {
	return subs.some(
		(s) => s.module === moduleSlug && s.lesson === lessonSlug && s.status !== 'not_started',
	);
}

/** A module is completed when its final task is approved by admin. */
export function moduleCompleted(subs: SubmissionLike[], moduleSlug: string): boolean {
	return subs.some(
		(s) => s.module === moduleSlug && s.lesson === FINAL_TASK_LESSON && s.status === 'approved',
	);
}

/** The whole program is completed when all 6 final tasks are approved. */
export function programCompleted(subs: SubmissionLike[]): boolean {
	return allFinalTasks.every((ft) =>
		subs.some((s) => s.module === ft.moduleSlug && s.lesson === FINAL_TASK_LESSON && s.status === 'approved'),
	);
}

export function approvedFinalTaskCount(subs: SubmissionLike[]): number {
	return allFinalTasks.filter((ft) =>
		subs.some((s) => s.module === ft.moduleSlug && s.lesson === FINAL_TASK_LESSON && s.status === 'approved'),
	).length;
}

/** Whether a lesson (regular or final) is unlocked for the participant. */
export function isUnlocked(subs: SubmissionLike[], moduleSlug: string, lessonSlug: string): boolean {
	const m = modules.find((x) => x.slug === moduleSlug);
	if (!m) return false;

	if (lessonSlug === FINAL_TASK_LESSON) {
		// Final task unlocks when all regular lessons in the module are saved.
		return m.lessons.every((l) => lessonSaved(subs, moduleSlug, l.slug));
	}

	const idx = m.lessons.findIndex((l) => l.slug === lessonSlug);
	if (idx <= 0) return true; // first lesson of any module is always open
	const prev = m.lessons[idx - 1];
	return lessonSaved(subs, moduleSlug, prev.slug);
}

/** Find the next actionable step for the participant (first incomplete lesson
 *  or final task, in module order). */
export function nextStep(subs: SubmissionLike[]): { moduleSlug: string; lesson: string; title: string; moduleTitle: string } | null {
	for (const m of modules) {
		for (const l of m.lessons) {
			if (!lessonSaved(subs, m.slug, l.slug)) {
				return { moduleSlug: m.slug, lesson: l.slug, title: l.title, moduleTitle: m.title };
			}
		}
		// After all regular lessons, check the final task.
		if (!moduleCompleted(subs, m.slug)) {
			return {
				moduleSlug: m.slug,
				lesson: FINAL_TASK_LESSON,
				title: finalTasks[m.slug].title,
				moduleTitle: m.title,
			};
		}
	}
	return null;
}
