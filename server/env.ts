/** Konfigurasi dari variabel lingkungan. Diperiksa sekali saat server menyala. */
const flag = (v: string | undefined) => v === '1' || v === 'true';

export const env = {
	production: process.env.NODE_ENV === 'production',
	port: Number(process.env.PORT || 8787),
	databaseUrl: process.env.DATABASE_URL || '',
	jwtSecret: process.env.JWT_SECRET || '',
	siteOrigin: (process.env.SITE_ORIGIN || 'http://localhost:3000').replace(/\/$/, ''),
	/** Aktifkan bila server berada di belakang proxy (Hostinger): alamat IP dibaca dari X-Forwarded-For. */
	trustProxy: flag(process.env.TRUST_PROXY),
	/** Pendaftaran akun oleh pengunjung. Bawaan: tertutup. Admin tetap bisa membuat akun peserta. */
	publicSignup: flag(process.env.PUBLIC_SIGNUP),
	smtp: {
		host: process.env.SMTP_HOST || '',
		port: Number(process.env.SMTP_PORT || 465),
		secure: process.env.SMTP_SECURE ? flag(process.env.SMTP_SECURE) : Number(process.env.SMTP_PORT || 465) === 465,
		user: process.env.SMTP_USER || '',
		pass: process.env.SMTP_PASS || '',
		from: process.env.SMTP_FROM || '',
	},
	adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
	adminPassword: process.env.ADMIN_PASSWORD || '',
	/** Sekali pakai: ganti email akun admin lama ini menjadi ADMIN_EMAIL (data akun tetap sama). */
	adminRenameFrom: (process.env.ADMIN_RENAME_FROM || '').trim().toLowerCase(),
	adminName: process.env.ADMIN_NAME || 'Admin Masjid Muzaki',
};

export function assertEnv(): void {
	const problems: string[] = [];
	if (!env.databaseUrl) problems.push('DATABASE_URL belum diisi.');
	if (env.jwtSecret.length < 32) problems.push('JWT_SECRET harus diisi, minimal 32 karakter acak.');
	if (env.production && !/^https:\/\//.test(env.siteOrigin)) problems.push('SITE_ORIGIN harus berupa alamat https:// di produksi.');
	if (problems.length) throw new Error('Konfigurasi belum lengkap:\n- ' + problems.join('\n- '));
}
