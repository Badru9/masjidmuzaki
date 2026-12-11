// Harus diimpor paling awal: mengisi lingkungan sebelum modul server dibaca.
if (!process.env.DATABASE_URL) throw new Error('Isi DATABASE_URL dengan database KHUSUS uji (semua tabel di dalamnya akan dihapus).');
process.env.JWT_SECRET = 'rahasia-uji-yang-cukup-panjang-untuk-hs256-0123456789';
process.env.SITE_ORIGIN = 'https://example.test';
process.env.SMTP_HOST = '';
console.warn = () => {};
process.env.RATE_LIMIT = '0';
process.env.PUBLIC_SIGNUP = '1';
