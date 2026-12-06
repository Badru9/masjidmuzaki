import { askText } from '@/components/ask';
import { Button } from '@/components/arc/button/button';
import { useEffect, useState } from 'react';
import type { RecordModel } from 'pocketbase';
import { CalendarPlus, Loader2, AlertCircle, Users, CheckCircle2, XCircle, Upload } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { useAuth } from '@/hooks/use-auth';
import {
	EVENT_CATEGORIES, EVENT_STATUS_LABEL, REG_STATUS_LABEL, EVIDENCE_STATUS_LABEL,
	PRICING_LABEL, TARGET_LEVEL_LABEL,
} from '@/data/events';

const CAT_OPTS = EVENT_CATEGORIES.map((c) => c.id);
const STATUS_OPTS = ['draft', 'published', 'ongoing', 'completed', 'cancelled'];
const PRICE_OPTS = ['free', 'paid', 'barter'];
const LEVEL_OPTS = ['1', '2', '3', 'all'];

function emptyForm(ownerId: string) {
	return {
		name: '', slug: '', category: 'mabit-cuan', status: 'draft', target_level: 'all',
		description: '', start_at: '', end_at: '', location: '', maps_url: '', is_online: false,
		mentor_name: '', target_participants: '', takeaways: '', capacity: 0, pricing_type: 'free',
		price: 0, organizer: '', announcement: '', owner: ownerId,
	};
}

export function EventManager() {
	const { user } = useAuth();
	const [events, setEvents] = useState<RecordModel[]>([]);
	const [regs, setRegs] = useState<RecordModel[]>([]);
	const [users, setUsers] = useState<RecordModel[]>([]);
	const [loading, setLoading] = useState(true);
	const [msg, setMsg] = useState('');
	const [editing, setEditing] = useState<RecordModel | null>(null);
	const [form, setForm] = useState<Record<string, unknown>>(emptyForm(user?.id || ''));
	const [photo, setPhoto] = useState<File | null>(null);
	const [busy, setBusy] = useState(false);
	const [fileToken, setFileToken] = useState('');
	const [selEvent, setSelEvent] = useState<string>('');

	useEffect(() => {
		Promise.all([
			pb.collection('events').getFullList({ sort: '-start_at' }),
			pb.collection('event_registrations').getFullList({ sort: '-created' }),
			pb.collection('users').getFullList(),
		]).then(([e, r, u]) => { setEvents(e); setRegs(r); setUsers(u); })
			.catch(() => setMsg('Data event belum dapat dimuat.'))
			.finally(() => setLoading(false));
		pb.files.getToken().then(setFileToken).catch(() => {});
	}, []);

	function startEdit(e: RecordModel) {
		setEditing(e);
		setForm({ ...e, owner: e.owner });
		setPhoto(null);
	}

	function startNew() {
		setEditing(null);
		setForm(emptyForm(user?.id || ''));
		setPhoto(null);
	}

	async function save(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true); setMsg('');
		try {
			const data = new FormData();
			for (const [k, v] of Object.entries(form)) {
				if (v === null || v === undefined) continue;
				data.append(k, typeof v === 'boolean' ? String(v) : String(v));
			}
			if (photo) data.append('photo', photo);
			if (editing) {
				await pb.collection('events').update(editing.id, data);
				setMsg('Event diperbarui.');
			} else {
				await pb.collection('events').create(data);
				setMsg('Event dibuat.');
			}
			const list = await pb.collection('events').getFullList({ sort: '-start_at' });
			setEvents(list);
			startNew();
		} catch { setMsg('Gagal menyimpan event.'); }
		finally { setBusy(false); }
	}

	async function regAction(r: RecordModel, patch: Record<string, unknown>) {
		try {
			const updated = await pb.collection('event_registrations').update(r.id, patch);
			setRegs((prev) => prev.map((x) => (x.id === r.id ? updated : x)));
			setMsg('Pendaftaran diperbarui.');
		} catch { setMsg('Gagal memperbarui pendaftaran.'); }
	}

	async function reviewEvidence(r: RecordModel, evidence_status: 'approved' | 'rejected') {
		const note = await askText(`Catatan ${evidence_status === 'approved' ? 'persetujuan' : 'revisi'} (opsional):`, '') || '';
		await regAction(r, { evidence_status, evidence_note: note, reviewed_by: user?.id, evidence_reviewed_at: new Date().toISOString() });
	}

	const eventRegs = regs.filter((r) => !selEvent || r.event === selEvent);

	if (loading) return <p>Memuat data event…</p>;

	return (
		<div>
			<h1>Event</h1>
			<p>Buat dan kelola event praktik, kuota, pendaftar, daftar tunggu, check-in, bukti, dan pengumuman.</p>
			{msg && <p className="notice" role="status">{msg}</p>}

			<div className="panel">
				<h2>{editing ? 'Edit event' : 'Buat event baru'}</h2>
				<form onSubmit={save}>
					<div className="field-grid">
						<label className="field"><span>Nama event</span>
							<input value={String(form.name || '')} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
						</label>
						<label className="field"><span>Slug</span>
							<input value={String(form.slug || '')} onChange={(e) => setForm({ ...form, slug: e.target.value })} required pattern="[a-z0-9-]+" />
						</label>
						<label className="field"><span>Kategori</span>
							<select value={String(form.category || '')} onChange={(e) => setForm({ ...form, category: e.target.value })}>
								{CAT_OPTS.map((c) => <option key={c} value={c}>{c}</option>)}
							</select>
						</label>
						<label className="field"><span>Status</span>
							<select value={String(form.status || '')} onChange={(e) => setForm({ ...form, status: e.target.value })}>
								{STATUS_OPTS.map((s) => <option key={s} value={s}>{EVENT_STATUS_LABEL[s]}</option>)}
							</select>
						</label>
						<label className="field"><span>Level peserta</span>
							<select value={String(form.target_level || '')} onChange={(e) => setForm({ ...form, target_level: e.target.value })}>
								{LEVEL_OPTS.map((l) => <option key={l} value={l}>{TARGET_LEVEL_LABEL[l]}</option>)}
							</select>
						</label>
						<label className="field"><span>Kapasitas (0 = tak terbatas)</span>
							<input type="number" min="0" value={String(form.capacity ?? 0)} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} />
						</label>
						<label className="field"><span>Mulai (WIB)</span>
							<input type="datetime-local" value={String(form.start_at || '').slice(0, 16)} onChange={(e) => setForm({ ...form, start_at: e.target.value })} />
						</label>
						<label className="field"><span>Selesai (WIB)</span>
							<input type="datetime-local" value={String(form.end_at || '').slice(0, 16)} onChange={(e) => setForm({ ...form, end_at: e.target.value })} />
						</label>
						<label className="field"><span>Lokasi</span>
							<input value={String(form.location || '')} onChange={(e) => setForm({ ...form, location: e.target.value })} />
						</label>
						<label className="field"><span>Google Maps URL</span>
							<input value={String(form.maps_url || '')} onChange={(e) => setForm({ ...form, maps_url: e.target.value })} />
						</label>
						<label className="field"><span>Mentor/narasumber</span>
							<input value={String(form.mentor_name || '')} onChange={(e) => setForm({ ...form, mentor_name: e.target.value })} />
						</label>
						<label className="field"><span>Penyelenggara/mitra</span>
							<input value={String(form.organizer || '')} onChange={(e) => setForm({ ...form, organizer: e.target.value })} />
						</label>
						<label className="field"><span>Tipe harga</span>
							<select value={String(form.pricing_type || '')} onChange={(e) => setForm({ ...form, pricing_type: e.target.value })}>
								{PRICE_OPTS.map((p) => <option key={p} value={p}>{PRICING_LABEL[p]}</option>)}
							</select>
						</label>
						<label className="field"><span>Harga (Rp, 0 jika gratis)</span>
							<input type="number" min="0" value={String(form.price ?? 0)} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
						</label>
					</div>
					<label className="field" style={{ marginTop: 14 }}><span>Deskripsi</span>
						<textarea value={String(form.description || '')} onChange={(e) => setForm({ ...form, description: e.target.value })} />
					</label>
					<label className="field" style={{ marginTop: 14 }}><span>Target peserta</span>
						<input value={String(form.target_participants || '')} onChange={(e) => setForm({ ...form, target_participants: e.target.value })} />
					</label>
					<label className="field" style={{ marginTop: 14 }}><span>Hasil yang dibawa pulang</span>
						<textarea value={String(form.takeaways || '')} onChange={(e) => setForm({ ...form, takeaways: e.target.value })} />
					</label>
					<label className="field" style={{ marginTop: 14 }}><span>Pengumuman</span>
						<input value={String(form.announcement || '')} onChange={(e) => setForm({ ...form, announcement: e.target.value })} />
					</label>
					<label className="field" style={{ marginTop: 14 }}><span>Foto event</span>
						<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
					</label>
					<label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14 }}>
						<input type="checkbox" checked={!!form.is_online} onChange={(e) => setForm({ ...form, is_online: e.target.checked })} />
						Event online
					</label>
					<div className="toolbar">
						<Button className="ax-teal" type="submit" disabled={busy}>{busy ? 'Menyimpan…' : (editing ? 'Simpan perubahan' : 'Buat event')}</Button>
						{editing && <Button variant="secondary" type="button" onClick={startNew}>Batal edit</Button>}
					</div>
				</form>
			</div>

			<div className="panel">
				<h2>Daftar Event ({events.length})</h2>
				<div className="table-wrap">
					<table>
						<thead><tr><th>Nama</th><th>Kategori</th><th>Status</th><th>Mulai</th><th>Kuota</th><th>Tindakan</th></tr></thead>
						<tbody>
							{events.map((e) => (
								<tr key={e.id}>
									<td><strong>{e.name}</strong></td>
									<td>{e.category}</td>
									<td>{EVENT_STATUS_LABEL[e.status] || e.status}</td>
									<td>{e.start_at ? new Date(e.start_at).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Jakarta' }) : '-'}</td>
									<td>{e.registered_count || 0}/{e.capacity || '∞'}</td>
									<td>
										<Button variant="secondary" size="sm" onClick={() => startEdit(e)}>Edit</Button>
										<Button variant="secondary" size="sm" onClick={() => setSelEvent(selEvent === e.id ? '' : e.id)}>{selEvent === e.id ? 'Tutup pendaftar' : 'Pendaftar'}</Button>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				{events.length === 0 && <p>Belum ada event. Buat event pertama di atas.</p>}
			</div>

			{selEvent && (
				<div className="panel">
					<h2>Pendaftar, {events.find((e) => e.id === selEvent)?.name}</h2>
					{eventRegs.length === 0 ? <p>Belum ada pendaftar.</p> : (
						<div className="table-wrap">
							<table>
								<thead><tr><th>Peserta</th><th>Status</th><th>Bukti</th><th>Tindakan</th></tr></thead>
								<tbody>
									{eventRegs.map((r) => {
										const u = users.find((x) => x.id === r.owner);
										return (
											<tr key={r.id}>
												<td><strong>{u?.name || r.owner}</strong><br /><small>{u?.email}</small></td>
												<td>{REG_STATUS_LABEL[r.status] || r.status}</td>
												<td>{EVIDENCE_STATUS_LABEL[r.evidence_status || 'not_submitted']}</td>
												<td>
													{r.status === 'registered' && <Button variant="secondary" size="sm" onClick={() => regAction(r, { status: 'confirmed' })}>Konfirmasi</Button>}
													{r.status === 'confirmed' && <Button variant="secondary" size="sm" onClick={() => regAction(r, { status: 'checked_in', checked_in_at: new Date().toISOString() })}>Check-in</Button>}
													{r.status === 'waitlist' && <Button variant="secondary" size="sm" onClick={() => regAction(r, { status: 'confirmed' })}>Naikkan dari tunggu</Button>}
													{r.evidence_status === 'pending' && <>
														<Button variant="secondary" size="sm" onClick={() => reviewEvidence(r, 'approved')}>Setujui bukti</Button>
														<Button variant="secondary" size="sm" onClick={() => reviewEvidence(r, 'rejected')}>Revisi bukti</Button>
													</>}
													{r.evidence && fileToken && (Array.isArray(r.evidence) ? r.evidence : [r.evidence]).map((f: string) => (
														<a key={f} href={pb.files.getURL(r, f, { token: fileToken })} target="_blank" rel="noreferrer" style={{ display: 'block', fontSize: 10 }}>Lihat {f}</a>
													))}
												</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>
					)}
				</div>
			)}
		</div>
	);
}
