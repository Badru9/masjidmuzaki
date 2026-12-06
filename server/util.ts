import { randomBytes } from 'node:crypto';

/** Galat yang diteruskan ke klien dengan format yang sama seperti PocketBase. */
export class HttpError extends Error {
	status: number;
	data: Record<string, { code: string; message: string }>;

	constructor(status: number, message: string, data: HttpError['data'] = {}) {
		super(message);
		this.status = status;
		this.data = data;
	}
}

export const badRequest = (message: string, data?: HttpError['data']) => new HttpError(400, message, data);
export const forbidden = (message = 'Anda tidak diizinkan melakukan tindakan ini.') => new HttpError(403, message);
export const notFound = (message = 'Data tidak ditemukan.') => new HttpError(404, message);
export const fieldError = (field: string, code: string, message: string) => new HttpError(400, 'Data tidak valid.', { [field]: { code, message } });

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

/** ID acak 15 karakter, sama seperti PocketBase. */
export function newId(): string {
	const bytes = randomBytes(15);
	let out = '';
	for (const b of bytes) out += ALPHABET[b % ALPHABET.length];

	return out;
}

/** Waktu dalam format `2026-12-06 02:00:00.000Z`, urut sebagai teks. */
export function nowStamp(date = new Date()): string {
	return date.toISOString().replace('T', ' ');
}

export function toStamp(value: unknown): string {
	if (!value) return '';
	const d = new Date(String(value).replace(' ', 'T'));

	return Number.isNaN(d.getTime()) ? '' : nowStamp(d);
}
