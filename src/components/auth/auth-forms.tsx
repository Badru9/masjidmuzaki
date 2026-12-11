import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Alert } from '@/components/arc/alert/alert';
import { Button } from '@/components/arc/button/button';
import { Input } from '@/components/arc/input/input';
import { PasswordField } from '@/components/arc/password-field/password-field';
import { PageHead } from '@/components/page';
import { useAuth } from '@/hooks/use-auth';
import { whatsappUrl } from '@/data/seminar';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { PUBLIC_SIGNUP_OPEN } from '@/lib/site';

export function LoginForm() {
	const { login } = useAuth();
	const navigate = useNavigate();
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState('');

	return (
		<>
			<PageHead title="Masuk ke area peserta">Simpan hasil belajar dan bangun rumah digital usaha Anda.</PageHead>
			<form
				className="ax-card"
				onSubmit={async (e) => {
					e.preventDefault();
					if (busy) return;
					setBusy(true);
					setMessage('');
					const f = new FormData(e.currentTarget);
					try {
						await login(String(f.get('email')), String(f.get('password')));
						navigate('/member');
					} catch {
						setMessage('Periksa email dan kata sandi, lalu coba lagi.');
					} finally {
						setBusy(false);
					}
				}}
			>
				<Input label="Email" name="email" type="email" autoComplete="email" required />
				<PasswordField label="Kata sandi" name="password" autoComplete="current-password" required minLength={8} messages={{ showPassword: 'Tampilkan kata sandi', hidePassword: 'Sembunyikan kata sandi' }} />
				{message && <Alert tone="danger" title="Belum bisa masuk">{message}</Alert>}
				<div className="ax-primary"><Button type="submit" size="lg" loading={busy}>{busy ? 'Memproses' : 'Masuk'}</Button></div>
				<div className="ax-split-links">
					{PUBLIC_SIGNUP_OPEN
						? <Link className="ax-text-link" to="/daftar">Buat akun baru</Link>
						: <a className="ax-text-link" href={whatsappUrl} target="_blank" rel="noreferrer">Daftar lewat WhatsApp</a>}
					<Link className="ax-text-link" to="/lupa-password">Lupa kata sandi?</Link>
				</div>
			</form>
		</>
	);
}

export function ForgotForm() {
	const [busy, setBusy] = useState(false);
	const [sent, setSent] = useState(false);

	return (
		<>
			<PageHead title="Lupa kata sandi?">Masukkan email akun Anda. Tautan pemulihan akan dikirim ke email tersebut.</PageHead>
			<form
				className="ax-card"
				onSubmit={async (e) => {
					e.preventDefault();
					if (busy) return;
					setBusy(true);
					const f = new FormData(e.currentTarget);
					try {
						await pb.collection('users').requestPasswordReset(String(f.get('email')));
					} catch {
						/* Sengaja diabaikan: pesan berbeda akan membocorkan apakah email terdaftar. */
					} finally {
						setSent(true);
						setBusy(false);
					}
				}}
			>
				<Input label="Email" name="email" type="email" autoComplete="email" required />
				{sent && <Alert tone="info" title="Periksa email Anda">Jika alamat tersebut terdaftar, tautan pemulihan kata sandi akan dikirimkan.</Alert>}
				<div className="ax-primary"><Button type="submit" size="lg" loading={busy}>{busy ? 'Mengirim' : 'Kirim tautan pemulihan'}</Button></div>
				<Link className="ax-text-link" to="/login">Kembali ke halaman masuk</Link>
			</form>
		</>
	);
}

/** Halaman dari tautan email: membuat kata sandi baru. */
export function ResetPasswordForm({ token }: { token: string }) {
	const navigate = useNavigate();
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState('');

	if (!token) {
		return (
			<>
				<PageHead title="Tautan tidak lengkap">Buka tautan dari email pemulihan, atau minta tautan baru.</PageHead>
				<Link className="ax-text-link" to="/lupa-password">Minta tautan baru</Link>
			</>
		);
	}

	return (
		<>
			<PageHead title="Buat kata sandi baru">Pilih kata sandi baru untuk akun Anda. Tautan ini hanya bisa dipakai sekali.</PageHead>
			<form
				className="ax-card"
				onSubmit={async (e) => {
					e.preventDefault();
					if (busy) return;
					setBusy(true);
					setMessage('');
					const f = new FormData(e.currentTarget);
					try {
						await pb.collection('users').confirmPasswordReset(token, String(f.get('password')), String(f.get('passwordConfirm')));
						navigate('/login');
					} catch {
						setMessage('Tautan sudah dipakai atau kedaluwarsa, atau kata sandi belum sesuai. Minta tautan baru bila perlu.');
					} finally {
						setBusy(false);
					}
				}}
			>
				<PasswordField label="Kata sandi baru" name="password" autoComplete="new-password" required minLength={8} description="Minimal 8 karakter." messages={{ showPassword: 'Tampilkan kata sandi', hidePassword: 'Sembunyikan kata sandi' }} />
				<PasswordField label="Ulangi kata sandi baru" name="passwordConfirm" autoComplete="new-password" required minLength={8} messages={{ showPassword: 'Tampilkan kata sandi', hidePassword: 'Sembunyikan kata sandi' }} />
				{message && <Alert tone="danger" title="Kata sandi belum diubah">{message}</Alert>}
				<div className="ax-primary"><Button type="submit" size="lg" loading={busy}>{busy ? 'Menyimpan' : 'Simpan kata sandi'}</Button></div>
				<Link className="ax-text-link" to="/lupa-password">Minta tautan baru</Link>
			</form>
		</>
	);
}

/** Halaman dari tautan email: memverifikasi alamat email. */
export function VerifyEmail({ token }: { token: string }) {
	const [state, setState] = useState<'working' | 'ok' | 'failed'>(token ? 'working' : 'failed');

	useEffect(() => {
		if (!token) return;
		pb.collection('users').confirmVerification(token)
			.then(() => { setState('ok'); return pb.authStore.isValid ? pb.collection('users').authRefresh().catch(() => {}) : undefined; })
			.catch(() => setState('failed'));
	}, [token]);

	return (
		<>
			<PageHead title={state === 'ok' ? 'Email terverifikasi' : state === 'working' ? 'Memverifikasi email' : 'Tautan tidak berlaku'}>
				{state === 'ok' ? 'Terima kasih. Email Anda sudah terverifikasi.' : state === 'working' ? 'Mohon tunggu sebentar.' : 'Tautan sudah kedaluwarsa atau tidak lengkap. Kirim ulang email verifikasi dari Pengaturan Akun.'}
			</PageHead>
			<Link className="ax-link-button primary" to="/member">Buka area peserta</Link>
		</>
	);
}
