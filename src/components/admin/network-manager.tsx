import { confirmAction } from '@/components/ask';
import { Button } from '@/components/arc/button/button';
import { useEffect, useState } from 'react';
import type { RecordModel } from 'pocketbase';
import { AlertCircle, Loader2, Plus, Trash2, Pencil, X } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';

const VERIF_LABEL: Record<string, string> = {
	unverified: 'Belum terverifikasi',
	verified: 'Terverifikasi',
	rejected: 'Ditolak',
};
const VERIF_TONE: Record<string, string> = {
	unverified: 'ax-tone ax-tone-warning',
	verified: 'ax-tone ax-tone-success',
	rejected: 'ax-tone ax-tone-danger',
};

const EMPTY = {
	city: '', mosque_name: '', address: '', maps_url: '',
	coordinator_name: '', coordinator_phone: '', participant_count: 0,
	active_batch: '', upcoming_events: '', business_count: 0,
	verification_status: 'unverified', notes: '',
};

export function NetworkManager() {
	const [rows, setRows] = useState<RecordModel[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [editing, setEditing] = useState<RecordModel | null>(null);
	const [creating, setCreating] = useState(false);
	const [form, setForm] = useState<Record<string, unknown>>(EMPTY);
	const [busy, setBusy] = useState(false);

	function load() {
		setLoading(true);
		pb.collection('mosque_network').getFullList({ sort: '-created' })
			.then(setRows)
			.catch(() => setError('Data jejaring belum dapat dimuat.'))
			.finally(() => setLoading(false));
	}

	useEffect(() => { load(); }, []);

	function startCreate() {
		setForm(EMPTY);
		setCreating(true);
		setEditing(null);
	}
	function startEdit(r: RecordModel) {
		setForm({
			city: r.city || '', mosque_name: r.mosque_name || '', address: r.address || '',
			maps_url: r.maps_url || '', coordinator_name: r.coordinator_name || '',
			coordinator_phone: r.coordinator_phone || '', participant_count: r.participant_count ?? 0,
			active_batch: r.active_batch || '', upcoming_events: r.upcoming_events || '',
			business_count: r.business_count ?? 0, verification_status: r.verification_status || 'unverified',
			notes: r.notes || '',
		});
		setEditing(r);
		setCreating(false);
	}
	function closeForm() { setEditing(null); setCreating(false); setForm(EMPTY); }

	async function save(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setError('');
		try {
			const data = {
				...form,
				participant_count: Number(form.participant_count) || 0,
				business_count: Number(form.business_count) || 0,
			};
			if (editing) {
				await pb.collection('mosque_network').update(editing.id, data);
			} else {
				await pb.collection('mosque_network').create(data);
			}
			closeForm();
			load();
		} catch {
			setError('Gagal menyimpan data masjid.');
		} finally {
			setBusy(false);
		}
	}

	async function remove(id: string) {
		if (!await confirmAction('Hapus masjid mitra ini?', 'Hapus masjid', true)) return;
		try {
			await pb.collection('mosque_network').delete(id);
			load();
		} catch {
			setError('Gagal menghapus data masjid.');
		}
	}

	return (
		<>
			<h1>Jejaring Masjid Muzaki</h1>
			<p>Kelola masjid mitra. Hanya yang berstatus <strong>Terverifikasi</strong> yang tampil publik. Jangan masukkan data fiktif.</p>

			{error && (
				<div className="mm-notice error" role="status">
					<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>{error}</span></div>
				</div>
			)}

			<div className="mm-toolbar">
				<Button className="ax-teal" onClick={startCreate}><Plus size={16} aria-hidden="true" /> Tambah masjid mitra</Button>
			</div>

			{(creating || editing) && (
				<form className="mm-panel" onSubmit={save} style={{ marginBottom: 18 }}>
					<div className="flex items-center justify-between mb-3">
						<h2 style={{ margin: 0 }}>{editing ? 'Edit masjid mitra' : 'Masjid mitra baru'}</h2>
						<button type="button" className="mm-iconbtn" onClick={closeForm} aria-label="Tutup"><X size={18} aria-hidden="true" /></button>
					</div>
					<div className="mm-field-grid">
						<label className="mm-field"><span>Kota/kabupaten</span>
							<input className="mm-input" value={form.city as string} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
						</label>
						<label className="mm-field"><span>Nama masjid</span>
							<input className="mm-input" value={form.mosque_name as string} onChange={(e) => setForm({ ...form, mosque_name: e.target.value })} required />
						</label>
						<label className="mm-field"><span>Alamat</span>
							<input className="mm-input" value={form.address as string} onChange={(e) => setForm({ ...form, address: e.target.value })} />
						</label>
						<label className="mm-field"><span>Google Maps URL</span>
							<input className="mm-input" value={form.maps_url as string} onChange={(e) => setForm({ ...form, maps_url: e.target.value })} placeholder="https://maps.app.goo.gl/…" />
						</label>
						<label className="mm-field"><span>Koordinator</span>
							<input className="mm-input" value={form.coordinator_name as string} onChange={(e) => setForm({ ...form, coordinator_name: e.target.value })} />
						</label>
						<label className="mm-field"><span>WhatsApp koordinator</span>
							<input className="mm-input" value={form.coordinator_phone as string} onChange={(e) => setForm({ ...form, coordinator_phone: e.target.value })} />
						</label>
						<label className="mm-field"><span>Jumlah peserta</span>
							<input className="mm-input" type="number" min={0} value={form.participant_count as number} onChange={(e) => setForm({ ...form, participant_count: e.target.value })} />
						</label>
						<label className="mm-field"><span>Batch aktif</span>
							<input className="mm-input" value={form.active_batch as string} onChange={(e) => setForm({ ...form, active_batch: e.target.value })} />
						</label>
						<label className="mm-field"><span>Jumlah usaha jamaah</span>
							<input className="mm-input" type="number" min={0} value={form.business_count as number} onChange={(e) => setForm({ ...form, business_count: e.target.value })} />
						</label>
						<label className="mm-field"><span>Status verifikasi</span>
							<select className="mm-input" value={form.verification_status as string} onChange={(e) => setForm({ ...form, verification_status: e.target.value })}>
								<option value="unverified">Belum terverifikasi</option>
								<option value="verified">Terverifikasi</option>
								<option value="rejected">Ditolak</option>
							</select>
						</label>
					</div>
					<label className="mm-field" style={{ marginTop: 14 }}><span>Event mendatang</span>
						<input className="mm-input" value={form.upcoming_events as string} onChange={(e) => setForm({ ...form, upcoming_events: e.target.value })} />
					</label>
					<label className="mm-field" style={{ marginTop: 14 }}><span>Catatan</span>
						<textarea className="mm-input" value={form.notes as string} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
					</label>
					<div className="mm-toolbar" style={{ marginTop: 14 }}>
						<Button className="ax-teal" type="submit" disabled={busy}>
							{busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
							{busy ? 'Menyimpan…' : 'Simpan'}
						</Button>
						<Button variant="secondary" type="button" onClick={closeForm}>Batal</Button>
					</div>
				</form>
			)}

			{loading ? (
				<p>Memuat jejaring…</p>
			) : rows.length === 0 ? (
				<div className="mm-panel"><p>Belum ada masjid mitra. Tambahkan data nyata setelah verifikasi.</p></div>
			) : (
				<div className="mm-table-wrap">
					<table className="mm-table">
						<thead><tr><th>Masjid</th><th>Kota</th><th>Koordinator</th><th>Peserta</th><th>Usaha</th><th>Verifikasi</th><th>Tindakan</th></tr></thead>
						<tbody>
							{rows.map((m) => (
								<tr key={m.id}>
									<td><strong>{m.mosque_name}</strong></td>
									<td>{m.city}</td>
									<td>{m.coordinator_name || '-'}</td>
									<td>{m.participant_count ?? 0}</td>
									<td>{m.business_count ?? 0}</td>
									<td><span className={`mm-chip ${VERIF_TONE[m.verification_status] || ''}`} style={{ border: '1px solid' }}>{VERIF_LABEL[m.verification_status] || m.verification_status}</span></td>
									<td>
										<div className="mm-table-act">
											<Button variant="secondary" size="sm" onClick={() => startEdit(m)}><Pencil size={13} aria-hidden="true" /> Edit</Button>
											<Button variant="danger" size="sm" onClick={() => remove(m.id)}><Trash2 size={13} aria-hidden="true" /> Hapus</Button>
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</>
	);
}
