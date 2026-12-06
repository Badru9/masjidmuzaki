import nodemailer, { type Transporter } from 'nodemailer';
import { env } from './env.ts';

let transport: Transporter | null = null;

function getTransport() {
	if (!env.smtp.host) return null;

	transport ??= nodemailer.createTransport({
		host: env.smtp.host,
		port: env.smtp.port,
		secure: env.smtp.secure,
		auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
	});

	return transport;
}

export interface Mail { to: string; subject: string; html: string; text: string }

/**
 * Kirim email lewat SMTP. Tanpa SMTP, isi email dicatat di log (untuk pengembangan)
 * supaya alur seperti reset kata sandi tetap bisa dicoba.
 */
export async function sendMail(mail: Mail): Promise<void> {
	const t = getTransport();

	if (!t) {
		console.warn(`[email] SMTP belum diatur, email ke ${mail.to} tidak dikirim.${env.production ? '' : '\n' + mail.text}`);

		return;
	}

	await t.sendMail({ from: env.smtp.from || env.smtp.user, to: mail.to, subject: mail.subject, html: mail.html, text: mail.text });
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** Kerangka email sederhana bermerek Masjid Muzaki. */
export function emailLayout(title: string, intro: string, buttonLabel: string, link: string, note: string): Pick<Mail, 'html' | 'text'> {
	const html = `<!doctype html><html lang="id"><body style="margin:0;background:#f4f6f8;font-family:Arial,sans-serif;color:#12284c">
<table role="presentation" width="100%" style="padding:32px 16px"><tr><td align="center">
<table role="presentation" width="560" style="max-width:560px;background:#fff;border-radius:16px;border:1px solid #dde4ea">
<tr><td style="background:#12284c;color:#fff;padding:24px 32px;font-size:16px">Masjid Muzaki</td></tr>
<tr><td style="padding:32px">
<h1 style="margin:0 0 16px;font-size:22px">${esc(title)}</h1>
<p style="margin:0 0 24px;line-height:1.7;color:#475a73">${esc(intro)}</p>
<p style="margin:0 0 24px"><a href="${esc(link)}" style="display:inline-block;background:#0e7c86;color:#fff;text-decoration:none;padding:14px 28px;border-radius:10px">${esc(buttonLabel)}</a></p>
<p style="margin:0 0 8px;font-size:13px;color:#475a73;word-break:break-all">Jika tombol tidak bisa dibuka, salin alamat ini:<br>${esc(link)}</p>
<p style="margin:16px 0 0;font-size:13px;color:#475a73">${esc(note)}</p>
</td></tr></table></td></tr></table></body></html>`;

	return { html, text: `${title}\n\n${intro}\n\n${link}\n\n${note}` };
}
