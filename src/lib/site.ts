/** Alamat publik situs, dipakai tag canonical, pratinjau, sitemap, dan robots saat build. */
/**
 * Untuk saat ini pendaftaran hanya lewat WhatsApp admin. Ubah ke true (dan isi PUBLIC_SIGNUP=1 di server)
 * untuk membuka lagi pendaftaran mandiri.
 */
export const PUBLIC_SIGNUP_OPEN = false;

export const SITE_ORIGIN: string = import.meta.env.VITE_SITE_ORIGIN || 'https://www.masjidmuzaki.com';
