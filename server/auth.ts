import { SignJWT, jwtVerify } from 'jose';
import { query } from './db.ts';
import type { Row } from './db.ts';
import { env } from './env.ts';
import { emailLayout, sendMail } from './mail.ts';
import type { AuthInfo } from './model.ts';
import { hashPassword, verifyPassword } from './password.ts';
import { fromDb } from './records.ts';
import { mustCollection } from './registry.ts';
import { systemUpdate } from './system.ts';
import { HttpError, badRequest, fieldError } from './util.ts';

type Purpose = 'auth' | 'file' | 'reset' | 'verify';
const TTL: Record<Purpose, string> = { auth: '14d', file: '2m', reset: '1h', verify: '7d' };
const key = () => new TextEncoder().encode(env.jwtSecret);

export function signToken(user: Row, purpose: Purpose): Promise<string> {
	return new SignJWT({ p: purpose, tv: Number(user.token_version ?? 0), em: purpose === 'verify' ? user.email : undefined })
		.setProtectedHeader({ alg: 'HS256' })
		.setSubject(String(user.id))
		.setIssuedAt()
		.setExpirationTime(TTL[purpose])
		.sign(key());
}

async function readToken(token: string, purpose: Purpose): Promise<{ sub: string; tv: number; em?: string } | null> {
	try {
		const { payload } = await jwtVerify(token, key(), { algorithms: ['HS256'] });

		if (payload.p !== purpose || !payload.sub) return null;

		return { sub: payload.sub, tv: Number(payload.tv ?? 0), em: payload.em as string | undefined };
	} catch {
		return null;
	}
}

async function userById(id: string): Promise<Row | null> {
	const rows = await query('SELECT * FROM `users` WHERE `id` = ? LIMIT 1', [id]);

	return rows[0] ? fromDb(mustCollection('users'), rows[0]) : null;
}

async function userByEmail(email: string): Promise<Row | null> {
	const rows = await query('SELECT * FROM `users` WHERE `email` = ? LIMIT 1', [email.trim().toLowerCase()]);

	return rows[0] ? fromDb(mustCollection('users'), rows[0]) : null;
}

const toInfo = (row: Row): AuthInfo => ({ id: String(row.id), role: String(row.role || ''), email: String(row.email), row });

/** Baca header Authorization (token mentah atau `Bearer ...`). Kembalikan `null` bila tidak sah. */
export async function authenticate(header: string | undefined): Promise<AuthInfo | null> {
	if (!header) return null;

	const token = header.replace(/^Bearer\s+/i, '').trim();
	const claims = await readToken(token, 'auth');

	if (!claims) return null;

	const row = await userById(claims.sub);

	// Versi token naik saat kata sandi diganti, sehingga token lama langsung tidak berlaku.
	if (!row || Number(row.token_version ?? 0) !== claims.tv) return null;

	return toInfo(row);
}

export async function fileTokenUser(token: string | undefined): Promise<AuthInfo | null> {
	const claims = token ? await readToken(token, 'file') : null;

	if (!claims) return null;

	const row = await userById(claims.sub);

	return row ? toInfo(row) : null;
}

export const issueFileToken = (auth: AuthInfo) => signToken(auth.row, 'file');

/** Hash palsu agar waktu respons sama untuk email yang tidak terdaftar. */
let dummyHash: Promise<string> | null = null;

export async function loginWithPassword(identity: string, password: string): Promise<{ token: string; row: Row }> {
	const row = await userByEmail(identity);
	const ok = await verifyPassword(password, row ? String(row.password_hash) : await (dummyHash ??= hashPassword('tidak-dipakai')));

	if (!row || !ok) throw new HttpError(400, 'Email atau kata sandi salah.');

	return { token: await signToken(row, 'auth'), row };
}

export async function refreshSession(auth: AuthInfo): Promise<{ token: string; row: Row }> {
	return { token: await signToken(auth.row, 'auth'), row: auth.row };
}

// ---- email

export async function sendVerificationEmail(user: Row): Promise<void> {
	const token = await signToken(user, 'verify');
	const link = `${env.siteOrigin}/verifikasi-email?token=${encodeURIComponent(token)}`;
	const body = emailLayout(
		'Verifikasi email Anda',
		'Terima kasih sudah membuat akun Masjid Muzaki. Verifikasi email diperlukan untuk membuka Level 1.',
		'Verifikasi email',
		link,
		'Tautan berlaku 7 hari. Abaikan email ini jika Anda tidak membuat akun.',
	);

	await sendMail({ to: String(user.email), subject: 'Verifikasi email Masjid Muzaki', ...body });
}

export async function requestVerification(email: string): Promise<void> {
	const row = await userByEmail(email);

	if (row && !row.verified) await sendVerificationEmail(row);
}

export async function confirmVerification(token: string): Promise<void> {
	const claims = await readToken(token, 'verify');
	const row = claims ? await userById(claims.sub) : null;

	if (!claims || !row || row.email !== claims.em) throw badRequest('Tautan verifikasi tidak valid atau sudah kedaluwarsa.');

	await systemUpdate('users', String(row.id), { verified: true });
}

export async function requestPasswordReset(email: string): Promise<void> {
	const row = await userByEmail(email);

	if (!row) return;

	const token = await signToken(row, 'reset');
	const link = `${env.siteOrigin}/atur-ulang-sandi?token=${encodeURIComponent(token)}`;
	const body = emailLayout(
		'Atur ulang kata sandi',
		'Kami menerima permintaan mengatur ulang kata sandi akun Masjid Muzaki Anda. Klik tombol berikut untuk membuat kata sandi baru.',
		'Atur ulang kata sandi',
		link,
		'Tautan berlaku 1 jam dan hanya bisa dipakai sekali. Abaikan email ini jika Anda tidak memintanya.',
	);

	await sendMail({ to: String(row.email), subject: 'Atur ulang kata sandi Masjid Muzaki', ...body });
}

export async function confirmPasswordReset(token: string, password: string, confirm: string): Promise<void> {
	const claims = await readToken(token, 'reset');
	const row = claims ? await userById(claims.sub) : null;

	if (!claims || !row || Number(row.token_version ?? 0) !== claims.tv) throw badRequest('Tautan tidak valid atau sudah dipakai.');
	if (password.length < 8 || password.length > 72) throw fieldError('password', 'validation_length_out_of_range', 'Kata sandi 8 sampai 72 karakter.');
	if (password !== confirm) throw fieldError('passwordConfirm', 'validation_values_mismatch', 'Konfirmasi kata sandi tidak sama.');

	await systemUpdate('users', String(row.id), { password_hash: await hashPassword(password), token_version: Number(row.token_version ?? 0) + 1 });
}
