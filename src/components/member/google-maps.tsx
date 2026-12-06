import { Button } from '@/components/arc/button/button';
import { useState } from 'react';
import type { RecordModel } from 'pocketbase';
import { MapPin, ExternalLink, Loader2, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';

const STATUSES: { value: string; label: string }[] = [
	{ value: 'belum_dimulai', label: 'Belum dibuat' },
	{ value: 'disiapkan', label: 'Sedang disiapkan' },
	{ value: 'diajukan', label: 'Diajukan' },
	{ value: 'menunggu_verifikasi', label: 'Menunggu verifikasi' },
	{ value: 'aktif', label: 'Sudah aktif' },
	{ value: 'belum_memenuhi_syarat', label: 'Belum memenuhi syarat' },
];

function statusBlock(google_status: string) {
	const s = google_status || 'belum_dimulai';
	if (s === 'aktif') return { cls: 'active', label: 'Sudah aktif', icon: CheckCircle2, hint: 'Google Maps Anda sudah aktif. Pembeli dapat menemukan usaha Anda di peta.' };
	if (s === 'belum_memenuhi_syarat') return { cls: 'fix', label: 'Perlu diperbaiki', icon: AlertCircle, hint: 'Google Business Profile belum memenuhi syarat. Periksa kembali data atau hubungi admin.' };
	if (s === 'belum_dimulai') return { cls: 'idle', label: 'Belum dibuat', icon: Info, hint: 'Anda belum mulai membuat Google Business Profile.' };
	return { cls: 'progress', label: 'Sedang disiapkan', icon: Loader2, hint: 'Google Business Profile sedang dalam proses.' };
}

export function GoogleMaps({ business, onSaved }: { business: RecordModel | null; onSaved: (b: RecordModel) => void }) {
	const [status, setStatus] = useState(business?.google_status || 'belum_dimulai');
	const [mapsUrl, setMapsUrl] = useState(business?.maps_url || '');
	const [note, setNote] = useState(business?.verification_note || '');
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState('');

	if (!business) {
		return (
			<div className="mm-state">
				<div className="mm-state-icon"><MapPin size={24} aria-hidden="true" /></div>
				<h3>Profil usaha belum ada</h3>
				<p>Lengkapi profil usaha terlebih dahulu sebelum mengatur Google Maps.</p>
				<a className="mm-btn" href="/member/profil-usaha">Lengkapi profil usaha</a>
			</div>
		);
	}

	const block = statusBlock(status);
	const Icon = block.icon;
	const isActive = status === 'aktif';

	async function save() {
		setBusy(true);
		setMessage('');
		try {
			const updated = await pb.collection('businesses').update(business!.id, {
				google_status: status,
				maps_url: mapsUrl,
				verification_note: note,
			});
			onSaved(updated);
			setMessage('Status Google Maps disimpan.');
		} catch {
			setMessage('Gagal menyimpan. Coba lagi.');
		} finally {
			setBusy(false);
		}
	}

	return (
		<>
			<h1>Google Maps</h1>
			<p>Google Maps adalah keluaran wajib peserta. Status ini membantu Anda dan admin memantau kesiapan Google Business Profile usaha Anda.</p>

			<div className={`mm-maps-status ${block.cls}`}>
				<div className="mm-maps-icon"><Icon size={22} aria-hidden="true" /></div>
				<div>
					<strong>{block.label}</strong>
					<small>{block.hint}</small>
				</div>
			</div>

			<div className="mm-panel">
				<h2>Status Google Business Profile</h2>
				<label className="mm-field" style={{ marginBottom: 16 }}>
					<span>Status saat ini</span>
					<select className="mm-select" value={status} onChange={(e) => setStatus(e.target.value)}>
						{STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
					</select>
				</label>

				<label className="mm-field" style={{ marginBottom: 16 }}>
					<span>Tautan Google Maps</span>
					<input
						className="mm-input"
						type="url"
						value={mapsUrl}
						onChange={(e) => setMapsUrl(e.target.value)}
						placeholder="https://maps.google.com/…"
					/>
					<span className="mm-hint">Tempel tautan Google Maps usaha Anda. Tautan tidak otomatis dianggap valid, admin akan memeriksa.</span>
				</label>

				<label className="mm-field" style={{ marginBottom: 16 }}>
					<span>Catatan verifikasi</span>
					<textarea
						className="mm-input"
						value={note}
						onChange={(e) => setNote(e.target.value)}
						placeholder="Catatan langkah verifikasi Anda…"
					/>
				</label>

				<div className="mm-toolbar">
					<Button className="ax-teal" onClick={save} disabled={busy}>
						{busy ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Menyimpan…</> : 'Simpan status Maps'}
					</Button>
					{isActive && mapsUrl && (
						<a className="mm-btn ghost" href={mapsUrl} target="_blank" rel="noreferrer">
							Buka Google Maps <ExternalLink size={15} aria-hidden="true" />
						</a>
					)}
				</div>
			</div>

			<div className="mm-panel">
				<h2>Pelajari Cara Membuat Google Maps</h2>
				<p>Google Business Profile membantu pembeli sekitar menemukan usaha Anda. Pendaftaran dilakukan di Google Business Profile jika usaha Anda memenuhi syarat lokasi atau wilayah layanan.</p>
				<p>Siapkan data berikut sebelum mendaftar: nama usaha (sama dengan kanal lain), alamat atau wilayah layanan, nomor WhatsApp, dan jam buka.</p>
				<div className="mm-toolbar">
					<a className="mm-btn ghost" href="https://www.google.com/business/" target="_blank" rel="noreferrer">
						Buka Google Business Profile <ExternalLink size={15} aria-hidden="true" />
					</a>
					<a className="mm-textlink" href="/belajar/sales-marketing/google-business-profile">Pelajari di Modul Sales &amp; Marketing →</a>
				</div>
			</div>

			<div className="mm-notice info">
				<div className="mm-notice-row"><Info size={18} aria-hidden="true" /><span>Jangan mengisi alamat palsu. Maps hanya tampil publik setelah status aktif dan Anda menyetujui publikasi.</span></div>
			</div>

			{message && (
				<div className={`mm-notice ${message.includes('Gagal') ? 'error' : 'success'}`} role="status">
					<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>{message}</span></div>
				</div>
			)}
		</>
	);
}
