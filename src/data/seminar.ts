/**
 * Satu-satunya sumber data seminar, mengikuti flyer "AI for Business".
 * Ubah di sini, lalu build ulang (meta pratinjau ditulis saat build).
 */
export const SEMINAR = {
	label: 'Training exclusive',
	title: 'AI for Business',
	tagline: 'Tingkatkan bisnis Anda dengan teknologi masa depan.',
	speaker: { name: 'Mang Tab', role: 'Konsultan Bisnis', photo: '/pemateri-mang-tab.jpg' },
	/** Sengaja belum bertanggal, agar terasa eksklusif. */
	date: 'Jadwal menyusul',
	time: '09.00 WIB sampai selesai',
	venue: 'Aula Masjid Sejuta Pemuda',
	requirements: [
		'Wajib berlangganan ChatGPT atau Claude berbayar',
		'Wajib bawa laptop',
		'Wajib punya kuota internet',
	],
	admin: {
		/** Nomor untuk tampilan. */
		display: '0852 8396 6520',
		/** Format internasional tanpa "+", untuk tautan wa.me. */
		whatsapp: '6285283966520',
	},
	/** Pesan yang otomatis terisi di WhatsApp calon peserta. */
	message: [
		'Halo Admin Masjid Muzaki, saya tertarik mengikuti seminar AI for Business bersama Mang Tab di Aula Masjid Sejuta Pemuda.',
		'Mohon info jadwal dan cara pendaftarannya.',
		'',
		'Nama: ',
		'Asal kota: ',
		'Bidang usaha: ',
	].join('\n'),
};

export const FAQS = [
	{ question: 'Bagaimana cara mendaftar?', answer: `Chat admin registrasi lewat WhatsApp di ${SEMINAR.admin.display}. Pesan pembuka sudah terisi, Anda tinggal melengkapi data diri.` },
	{ question: 'Kapan seminarnya?', answer: `Tanggal akan diumumkan menyusul. Acara dimulai pukul ${SEMINAR.time}.` },
	{ question: 'Di mana tempatnya?', answer: `${SEMINAR.venue}.` },
	{ question: 'Apa yang perlu saya siapkan?', answer: 'Laptop, kuota internet, dan langganan ChatGPT atau Claude berbayar.' },
];

export const whatsappUrl = `https://wa.me/${SEMINAR.admin.whatsapp}?text=${encodeURIComponent(SEMINAR.message)}`;
