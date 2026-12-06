import { askText } from '@/components/ask';
import { Button } from '@/components/arc/button/button';
import { useEffect, useState } from 'react';
import type { RecordModel } from 'pocketbase';
import { AlertCircle, Loader2 } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { useAuth } from '@/hooks/use-auth';
import {
	TICKET_CATEGORIES, ticketCategoryLabel, TICKET_STATUS_LABEL, TICKET_STATUS_ORDER,
	TICKET_PRIORITY_LABEL,
} from '@/data/support';

const TONE: Record<string, string> = {
	baru: 'ax-tone ax-tone-info',
	diperiksa: 'ax-tone ax-tone-info',
	perlu_info: 'ax-tone ax-tone-warning',
	ditugaskan: 'ax-tone ax-tone-info',
	selesai: 'ax-tone ax-tone-success',
	ditutup: 'ax-tone ax-tone-neutral',
};

export function TicketManager() {
	const { user } = useAuth();
	const [tickets, setTickets] = useState<RecordModel[]>([]);
	const [users, setUsers] = useState<RecordModel[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [filter, setFilter] = useState('all');
	const [busyId, setBusyId] = useState('');

	useEffect(() => {
		Promise.all([
			pb.collection('support_tickets').getFullList({ sort: '-created' }),
			pb.collection('users').getFullList(),
		])
			.then(([t, u]) => { setTickets(t); setUsers(u); })
			.catch(() => setError('Data tiket belum dapat dimuat.'))
			.finally(() => setLoading(false));
	}, []);

	const staff = users.filter((u) => u.role === 'admin' || u.role === 'mentor');
	const userName = (id: string) => users.find((u) => u.id === id)?.name || '-';

	async function update(id: string, patch: Record<string, unknown>) {
		setBusyId(id);
		try {
			const r = await pb.collection('support_tickets').update(id, patch);
			setTickets((prev) => prev.map((x) => (x.id === id ? r : x)));
		} catch {
			setError('Gagal memperbarui tiket.');
		} finally {
			setBusyId('');
		}
	}

	async function saveNote(t: RecordModel) {
		const note = await askText('Catatan admin untuk pengirim:', t.admin_note || '');
		if (note === null) return;
		const patch: Record<string, unknown> = { admin_note: note };
		if (t.status === 'selesai' || t.status === 'ditutup') {
			patch.closed_at = new Date().toISOString();
		}
		await update(t.id, patch);
	}

	const visible = filter === 'all' ? tickets : tickets.filter((t) => t.status === filter);
	const counts: Record<string, number> = { all: tickets.length };
	for (const s of TICKET_STATUS_ORDER) counts[s] = tickets.filter((t) => t.status === s).length;

	return (
		<>
			<h1>Tiket Bantuan & Kemitraan</h1>
			<p>Kelola seluruh tiket dari formulir publik. Ubah status, tugaskan penanggung jawab, dan beri catatan.</p>

			{error && (
				<div className="mm-notice error" role="status">
					<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>{error}</span></div>
				</div>
			)}

			<div className="mm-toolbar" style={{ flexWrap: 'wrap' }}>
				<Button variant={filter === 'all' ? 'primary' : 'secondary'} className={filter === 'all' ? 'ax-teal' : ''} onClick={() => setFilter('all')}>Semua ({counts.all})</Button>
				{TICKET_STATUS_ORDER.map((s) => (
					<Button variant={filter === s ? 'primary' : 'secondary'} className={filter === s ? 'ax-teal' : ''} key={s} onClick={() => setFilter(s)}>
						{TICKET_STATUS_LABEL[s]} ({counts[s] || 0})
					</Button>
				))}
			</div>

			{loading ? (
				<p>Memuat tiket…</p>
			) : visible.length === 0 ? (
				<div className="mm-panel"><p>Tidak ada tiket pada status ini.</p></div>
			) : (
				<div className="space-y-4">
					{visible.map((t) => (
						<div className="mm-panel" key={t.id} style={{ padding: 22 }}>
							<div className="flex flex-wrap items-start justify-between gap-3 mb-3">
								<div>
									<h2 style={{ fontSize: 17, marginBottom: 4 }}>{t.subject}</h2>
									<p style={{ fontSize: 12, color: 'var(--gray)' }}>
										<strong>{ticketCategoryLabel(t.category)}</strong>
										{' · '}Dikirim {new Date(t.created).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
										{t.owner ? <> · Pengirim: <strong>{userName(t.owner)}</strong></> : ' · Tamu (tidak login)'}
									</p>
								</div>
								<span className={TONE[t.status] || 'ax-tone'}>
									{TICKET_STATUS_LABEL[t.status] || t.status}
								</span>
							</div>

							<p style={{ fontSize: 13, marginBottom: 8 }}>{t.message}</p>

							{(t.contact_name || t.contact_email || t.contact_phone) && (
								<p style={{ fontSize: 12, color: 'var(--gray)', marginBottom: 8 }}>
									Kontak: {t.contact_name || '-'}{t.contact_email ? ` · ${t.contact_email}` : ''}{t.contact_phone ? ` · ${t.contact_phone}` : ''}
								</p>
							)}
							{t.admin_note && <p className="mm-notice info" style={{ fontSize: 12 }}>Catatan admin: {t.admin_note}</p>}

							<div className="mm-field-grid" style={{ marginTop: 14 }}>
								<label className="mm-field">
									<span>Status</span>
									<select value={t.status} disabled={busyId === t.id} onChange={(e) => {
										const patch: Record<string, unknown> = { status: e.target.value };
										if (e.target.value === 'selesai' || e.target.value === 'ditutup') {
											patch.closed_at = new Date().toISOString();
										}
										update(t.id, patch);
									}}>
										{TICKET_STATUS_ORDER.map((s) => <option key={s} value={s}>{TICKET_STATUS_LABEL[s]}</option>)}
									</select>
								</label>
								<label className="mm-field">
									<span>Prioritas</span>
									<select value={t.priority || 'normal'} disabled={busyId === t.id} onChange={(e) => update(t.id, { priority: e.target.value })}>
										<option value="normal">{TICKET_PRIORITY_LABEL.normal}</option>
										<option value="tinggi">{TICKET_PRIORITY_LABEL.tinggi}</option>
										<option value="mendesak">{TICKET_PRIORITY_LABEL.mendesak}</option>
									</select>
								</label>
								<label className="mm-field">
									<span>Penanggung jawab</span>
									<select value={t.assigned_to || ''} disabled={busyId === t.id} onChange={(e) => update(t.id, { assigned_to: e.target.value || null })}>
										<option value="">Belum ditugaskan</option>
										{staff.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.role})</option>)}
									</select>
								</label>
							</div>

							<div className="mm-toolbar" style={{ marginTop: 10 }}>
								<Button variant="secondary" onClick={() => saveNote(t)} disabled={busyId === t.id}>Catatan admin</Button>
								{busyId === t.id && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
							</div>
						</div>
					))}
				</div>
			)}
		</>
	);
}
