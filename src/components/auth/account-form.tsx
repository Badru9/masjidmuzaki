import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Alert } from '@/components/arc/alert/alert';
import { Button } from '@/components/arc/button/button';
import { Checkbox } from '@/components/arc/checkbox/checkbox';
import { Input } from '@/components/arc/input/input';
import { PasswordField } from '@/components/arc/password-field/password-field';
import { Select } from '@/components/arc/select/select';
import { PageHead } from '@/components/page';
import { useAuth } from '@/hooks/use-auth';

const CONDITIONS = [
	{ value: 'belum_ada_ide', label: 'Belum punya ide usaha' },
	{ value: 'punya_ide', label: 'Sudah punya ide, belum mulai menjual' },
	{ value: 'sudah_mulai', label: 'Sudah mulai, belum ada penjualan rutin' },
	{ value: 'sudah_berjualan', label: 'Sudah berjualan, pendapatan belum stabil' },
	{ value: 'sudah_stabil', label: 'Penjualan sudah rutin dan stabil' },
	{ value: 'sudah_punya_tim', label: 'Sudah punya tim atau sistem' },
];

export function AccountForm() {
	const { signup } = useAuth();
	const navigate = useNavigate();
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState('');
	const [condition, setCondition] = useState('belum_ada_ide');
	const [consent, setConsent] = useState(false);

	return (
		<>
			<PageHead title="Buat akun peserta">
				Akun ini dipakai untuk materi belajar dan rumah digital usaha. Untuk mendaftar seminar, buka <Link className="ax-text-link" to="/seminar">halaman seminar</Link>.
			</PageHead>
			<form
				className="ax-card"
				onSubmit={async (e) => {
					e.preventDefault();
					if (busy) return;
					if (!consent) {
						setMessage('Centang persetujuan penggunaan data untuk melanjutkan.');
						return;
					}
					setBusy(true);
					setMessage('');
					const f = new FormData(e.currentTarget);
					try {
						await signup(String(f.get('email')), String(f.get('password')), {
							name: f.get('name'),
							phone: f.get('phone'),
							city: f.get('city'),
							business_condition: condition,
							consent_program: true,
							role: 'participant',
							participant_status: 'pending',
						});
						navigate('/member');
					} catch {
						setMessage('Pakai email yang belum terdaftar dan kata sandi minimal 8 karakter.');
					} finally {
						setBusy(false);
					}
				}}
			>
				<Input label="Nama lengkap" name="name" autoComplete="name" required />
				<Input label="Nomor WhatsApp" name="phone" type="tel" autoComplete="tel" required />
				<Input label="Email" name="email" type="email" autoComplete="email" required />
				<Input label="Kota atau kabupaten" name="city" autoComplete="address-level2" required />
				<Select label="Kondisi usaha" options={CONDITIONS} value={condition} onValueChange={setCondition} />
				<PasswordField label="Kata sandi" name="password" autoComplete="new-password" required minLength={8} description="Minimal 8 karakter." messages={{ showPassword: 'Tampilkan kata sandi', hidePassword: 'Sembunyikan kata sandi' }} />
				<Checkbox
					label="Saya menyetujui penggunaan data saya"
					description="Data dipakai Masjid Muzaki untuk administrasi dan komunikasi program."
					checked={consent}
					onCheckedChange={(next) => setConsent(next === true)}
				/>
				{message && <Alert tone="danger" title="Akun belum dibuat">{message}</Alert>}
				<div className="ax-primary"><Button type="submit" size="lg" loading={busy}>{busy ? 'Memproses' : 'Buat akun'}</Button></div>
				<Link className="ax-text-link" to="/login">Sudah punya akun? Masuk</Link>
			</form>
		</>
	);
}
