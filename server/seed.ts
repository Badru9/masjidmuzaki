import { query } from './db.ts';
import { systemCount, systemCreate } from './system.ts';

/**
 * Data awal untuk database kosong. Hanya memuat fakta yang sudah tertulis di website
 * (seminar "AI for Business": pemateri, tempat, nomor admin). Alamat, email, media sosial,
 * jejaring masjid, dan video pelajaran sengaja dikosongkan: admin mengisinya lewat panel admin.
 *
 * Aman dijalankan berulang kali: tabel yang sudah berisi tidak disentuh.
 */
export async function seedInitialData(): Promise<void> {
	if ((await systemCount('contact_settings', '1=1')) === 0) {
		await systemCreate('contact_settings', {
			secretariat_name: 'Sekretariat Masjid Muzaki',
			whatsapp: '6285283966520',
			service_hours: 'Chat admin lewat WhatsApp',
			notes: 'Hubungi admin lewat WhatsApp untuk pendaftaran dan informasi program.',
		});
		console.log('[seed] contact_settings diisi.');
	}

	if ((await systemCount('events', '1=1')) === 0) {
		// Event butuh pemilik: akun admin pertama. Tanpa admin, event dilewati dan dibuat pada start berikutnya.
		const [admin] = await query<{ id: string }>("SELECT `id` FROM `users` WHERE `role` = 'admin' ORDER BY `created` LIMIT 1");

		if (!admin) {
			console.log('[seed] Belum ada admin, event awal dilewati.');

			return;
		}

		await systemCreate('events', {
			owner: admin.id,
			name: 'Training AI for Business',
			slug: 'training-ai-for-business',
			category: 'workshop-ai-seller',
			status: 'published',
			target_level: 'all',
			description: 'Tingkatkan bisnis Anda dengan teknologi masa depan. Training eksklusif bersama Mang Tab, Konsultan Bisnis.',
			location: 'Aula Masjid Sejuta Pemuda',
			is_online: false,
			mentor_name: 'Mang Tab',
			organizer: 'Masjid Muzaki',
			target_participants: 'Pelaku usaha dan jamaah yang ingin memakai AI untuk bisnis',
			takeaways: 'Wajib berlangganan ChatGPT atau Claude berbayar\nWajib bawa laptop\nWajib punya kuota internet',
			announcement: 'Jadwal menyusul. Acara dimulai pukul 09.00 WIB sampai selesai. Daftar lewat WhatsApp admin: 0852 8396 6520.',
		});
		console.log('[seed] events diisi.');
	}
}
