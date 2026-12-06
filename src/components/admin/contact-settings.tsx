import { Button } from '@/components/arc/button/button';
import { useEffect, useState } from 'react';
import type { RecordModel } from 'pocketbase';
import { AlertCircle, Loader2, Save } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';

const EMPTY = {
	secretariat_name: '', address: '', maps_url: '', whatsapp: '',
	email: '', service_hours: '', instagram: '', tiktok: '', facebook: '', notes: '',
};

export function ContactSettings() {
	const [rec, setRec] = useState<RecordModel | null>(null);
	const [form, setForm] = useState<Record<string, string>>(EMPTY);
	const [loading, setLoading] = useState(true);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [message, setMessage] = useState('');

	useEffect(() => {
		pb.collection('contact_settings').getFullList()
			.then((list) => {
				const r = list[0] ?? null;
				setRec(r);
				if (r) {
					setForm({
						secretariat_name: r.secretariat_name || '',
						address: r.address || '',
						maps_url: r.maps_url || '',
						whatsapp: r.whatsapp || '',
						email: r.email || '',
						service_hours: r.service_hours || '',
						instagram: r.instagram || '',
						tiktok: r.tiktok || '',
						facebook: r.facebook || '',
						notes: r.notes || '',
					});
				}
			})
			.catch(() => setError('Pengaturan kontak belum dapat dimuat.'))
			.finally(() => setLoading(false));
	}, []);

	async function save(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setError('');
		setMessage('');
		try {
			if (rec) {
				const r = await pb.collection('contact_settings').update(rec.id, form);
				setRec(r);
			} else {
				const r = await pb.collection('contact_settings').create(form);
				setRec(r);
			}
			setMessage('Pengaturan kontak disimpan.');
		} catch {
			setError('Gagal menyimpan pengaturan kontak.');
		} finally {
			setBusy(false);
		}
	}

	if (loading) return <p>Memuat pengaturan kontak…</p>;

	return (
		<>
			<h1>Pengaturan Kontak</h1>
			<p>Informasi ini tampil publik di halaman <strong>Hubungi Tim Masjid Muzaki</strong>. Kosongkan bidang yang belum ditetapkan.</p>

			{error && (
				<div className="mm-notice error" role="status">
					<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>{error}</span></div>
				</div>
			)}
			{message && (
				<div className="mm-notice success" role="status">
					<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>{message}</span></div>
				</div>
			)}

			<form className="mm-panel" onSubmit={save}>
				<div className="mm-field-grid">
					<label className="mm-field"><span>Nama sekretariat/pengelola</span>
						<input className="mm-input" value={form.secretariat_name} onChange={(e) => setForm({ ...form, secretariat_name: e.target.value })} placeholder="Tim Masjid Muzaki" />
					</label>
					<label className="mm-field"><span>WhatsApp resmi</span>
						<input className="mm-input" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} placeholder="6281234567890" />
					</label>
					<label className="mm-field"><span>Email resmi</span>
						<input className="mm-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="halo@masjidmuzaki.com" />
					</label>
					<label className="mm-field"><span>Jam layanan</span>
						<input className="mm-input" value={form.service_hours} onChange={(e) => setForm({ ...form, service_hours: e.target.value })} placeholder="Senin–Jumat, 09.00–16.00 WIB" />
					</label>
					<label className="mm-field"><span>Instagram</span>
						<input className="mm-input" value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} placeholder="https://instagram.com/…" />
					</label>
					<label className="mm-field"><span>TikTok</span>
						<input className="mm-input" value={form.tiktok} onChange={(e) => setForm({ ...form, tiktok: e.target.value })} placeholder="https://tiktok.com/@" />
					</label>
					<label className="mm-field"><span>Facebook</span>
						<input className="mm-input" value={form.facebook} onChange={(e) => setForm({ ...form, facebook: e.target.value })} placeholder="https://facebook.com/…" />
					</label>
					<label className="mm-field"><span>Google Maps URL</span>
						<input className="mm-input" value={form.maps_url} onChange={(e) => setForm({ ...form, maps_url: e.target.value })} placeholder="https://maps.app.goo.gl/…" />
					</label>
				</div>
				<label className="mm-field" style={{ marginTop: 14 }}><span>Alamat</span>
					<textarea className="mm-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
				</label>
				<label className="mm-field" style={{ marginTop: 14 }}><span>Catatan tambahan</span>
					<textarea className="mm-input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
				</label>
				<div className="mm-toolbar" style={{ marginTop: 14 }}>
					<Button className="ax-teal" type="submit" disabled={busy}>
						{busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Save size={16} aria-hidden="true" />}
						{busy ? 'Menyimpan…' : 'Simpan pengaturan'}
					</Button>
				</div>
			</form>
		</>
	);
}
