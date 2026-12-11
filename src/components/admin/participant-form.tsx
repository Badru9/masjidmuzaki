import { useState } from 'react';
import type { RecordModel } from 'pocketbase';
import { ClipboardCopy, Dices, Loader2, UserPlus } from 'lucide-react';
import { Button } from '@/components/arc/button/button';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';

const CONDITIONS: [string, string][] = [
	['', 'Belum diisi'],
	['belum_ada_ide', 'Belum ada ide usaha'],
	['punya_ide', 'Punya ide usaha'],
	['sudah_mulai', 'Sudah mulai usaha'],
	['sudah_berjualan', 'Sudah berjualan'],
	['sudah_stabil', 'Usaha sudah stabil'],
	['sudah_punya_tim', 'Sudah punya tim'],
];

const EMPTY = { name: '', email: '', phone: '', city: '', mosque_or_community: '', business_condition: '' };

/** Kata sandi acak 12 karakter tanpa huruf yang mudah tertukar (I, l, O, 0, 1). */
function randomPassword(length = 12): string {
	const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
	const bytes = new Uint8Array(length);

	crypto.getRandomValues(bytes);

	return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

/** Nomor WhatsApp untuk tautan wa.me: angka saja, awalan 0 menjadi 62. */
function waNumber(phone: string): string {
	return phone.replace(/[^0-9]/g, '').replace(/^0/, '62');
}

function errorText(err: unknown): string {
	const e = err as { status?: number; response?: { data?: Record<string, { message?: string }>; message?: string } };
	const fields = e.response?.data ?? {};
	const first = Object.values(fields).find((f) => f?.message)?.message;

	if (first) return first;
	if (e.status === 403) return 'Hanya admin yang boleh menambah peserta. Masuk ulang sebagai admin.';

	return e.response?.message || 'Peserta belum bisa ditambahkan. Periksa isian lalu coba lagi.';
}

type Created = { name: string; email: string; password: string; phone: string };

export function ParticipantForm({ onCreated, onClose }: { onCreated: (user: RecordModel) => void; onClose: () => void }) {
	const [form, setForm] = useState(EMPTY);
	const [password, setPassword] = useState(() => randomPassword());
	const [verified, setVerified] = useState(true);
	const [activate, setActivate] = useState(true);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [created, setCreated] = useState<Created | null>(null);
	const [copied, setCopied] = useState(false);

	const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [key]: e.target.value });
	const loginUrl = `${window.location.origin}/login`;
	const message = (c: Created) =>
		`Assalamu'alaikum ${c.name}, akun Program Masjid Muzaki Anda sudah dibuat.\n\nMasuk di: ${loginUrl}\nEmail: ${c.email}\nKata sandi: ${c.password}\n\nSilakan ganti kata sandi setelah masuk pertama kali.`;

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setError('');

		try {
			const email = form.email.trim().toLowerCase();
			const payload: Record<string, unknown> = {
				email, name: form.name.trim(), phone: form.phone.trim(), city: form.city.trim(),
				mosque_or_community: form.mosque_or_community.trim(), password, passwordConfirm: password, verified,
			};

			if (form.business_condition) payload.business_condition = form.business_condition;

			let user = await pb.collection('users').create(payload);

			// Akun baru selalu berstatus pending. Admin yang menambahkan langsung mengaktifkannya.
			if (activate) user = await pb.collection('users').update(user.id, { participant_status: 'active' });

			onCreated(user);
			setCreated({ name: form.name.trim(), email, password, phone: form.phone });
		} catch (err) {
			setError(errorText(err));
		} finally {
			setBusy(false);
		}
	}

	async function copy(text: string) {
		try {
			await navigator.clipboard.writeText(text);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		} catch {
			setError('Gagal menyalin. Salin pesan secara manual.');
		}
	}

	function reset() {
		setForm(EMPTY);
		setPassword(randomPassword());
		setCreated(null);
		setError('');
	}

	if (created) {
		const text = message(created);
		const wa = waNumber(created.phone);

		return (
			<div className="panel">
				<h2>Peserta ditambahkan</h2>
				<p className="notice" role="status">Akun <strong>{created.email}</strong> sudah dibuat. Kata sandi hanya tampil sekarang, jadi kirimkan ke peserta sebelum menutup panel ini.</p>
				<pre style={{ whiteSpace: 'pre-wrap', background: 'rgba(0,0,0,.04)', padding: 12, borderRadius: 8 }}>{text}</pre>
				<div className="toolbar">
					<Button type="button" onClick={() => copy(text)}><ClipboardCopy size={16} aria-hidden="true" /> {copied ? 'Tersalin' : 'Salin pesan'}</Button>
					{wa && <a className="button" href={`https://wa.me/${wa}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">Kirim lewat WhatsApp</a>}
					<Button type="button" onClick={reset}><UserPlus size={16} aria-hidden="true" /> Tambah peserta lain</Button>
					<Button type="button" onClick={onClose}>Selesai</Button>
				</div>
			</div>
		);
	}

	return (
		<form className="panel" onSubmit={submit}>
			<h2>Tambah peserta</h2>
			<p>Untuk peserta yang mendaftar lewat WhatsApp. Kata sandi dibuat otomatis dan bisa Anda kirim ke peserta setelah disimpan.</p>
			{error && <p className="notice" role="alert">{error}</p>}
			<div className="toolbar" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
				<label className="field">Nama lengkap *
					<input value={form.name} onChange={set('name')} required autoComplete="off" />
				</label>
				<label className="field">Email *
					<input type="email" value={form.email} onChange={set('email')} required autoComplete="off" />
				</label>
				<label className="field">WhatsApp
					<input value={form.phone} onChange={set('phone')} placeholder="0812xxxxxxx" inputMode="tel" autoComplete="off" />
				</label>
				<label className="field">Kota
					<input value={form.city} onChange={set('city')} autoComplete="off" />
				</label>
				<label className="field">Masjid atau komunitas
					<input value={form.mosque_or_community} onChange={set('mosque_or_community')} autoComplete="off" />
				</label>
				<label className="field">Kondisi usaha
					<select value={form.business_condition} onChange={set('business_condition')}>
						{CONDITIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
					</select>
				</label>
				<label className="field">Kata sandi sementara (minimal 8 karakter)
					<span style={{ display: 'flex', gap: 8 }}>
						<input value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} maxLength={72} autoComplete="off" spellCheck={false} />
						<Button type="button" onClick={() => setPassword(randomPassword())} aria-label="Buat kata sandi acak baru"><Dices size={16} aria-hidden="true" /></Button>
					</span>
				</label>
			</div>
			<label style={{ display: 'block', marginTop: 12 }}>
				<input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} /> Email sudah dipastikan benar, tandai terverifikasi (tanpa kirim email verifikasi)
			</label>
			<label style={{ display: 'block', marginTop: 8 }}>
				<input type="checkbox" checked={activate} onChange={(e) => setActivate(e.target.checked)} /> Langsung aktifkan akun peserta
			</label>
			<div className="toolbar" style={{ marginTop: 14 }}>
				<Button type="submit" disabled={busy}>
					{busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <UserPlus size={16} aria-hidden="true" />}
					{busy ? 'Menyimpan…' : 'Tambah peserta'}
				</Button>
				<Button type="button" onClick={onClose} disabled={busy}>Batal</Button>
			</div>
		</form>
	);
}
