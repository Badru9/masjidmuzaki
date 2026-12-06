import { askText } from '@/components/ask';
import { Button } from '@/components/arc/button/button';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { AlertCircle, Loader2 } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { useAuth } from '@/hooks/use-auth';
import {
	SERVICES, SERVICE_MAP, REQUEST_STATUS_LABEL, REQUEST_STATUS_ORDER,
} from '@/data/services';

const STATUS_TONE: Record<string, string> = {
	submitted: 'ax-tone ax-tone-info',
	reviewed: 'ax-tone ax-tone-info',
	needs_data: 'ax-tone ax-tone-warning',
	scheduled: 'ax-tone ax-tone-info',
	in_progress: 'ax-tone ax-tone-info',
	completed: 'ax-tone ax-tone-success',
	rejected: 'ax-tone ax-tone-danger',
};

export function ServiceRequests() {
	const { user } = useAuth();
	const [requests, setRequests] = useState<RecordModel[]>([]);
	const [users, setUsers] = useState<RecordModel[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [filter, setFilter] = useState('all');
	const [busyId, setBusyId] = useState('');

	useEffect(() => {
		Promise.all([
			pb.collection('service_requests').getFullList({ sort: '-created' }),
			pb.collection('users').getFullList(),
		])
			.then(([r, u]) => {
				setRequests(r);
				setUsers(u);
			})
			.catch(() => setError('Data pengajuan belum dapat dimuat.'))
			.finally(() => setLoading(false));
	}, []);

	const mentors = users.filter((u) => u.role === 'mentor');
	const userName = (id: string) => users.find((u) => u.id === id)?.name || '-';

	async function update(id: string, patch: Record<string, unknown>) {
		setBusyId(id);
		try {
			const r = await pb.collection('service_requests').update(id, patch);
			setRequests((prev) => prev.map((x) => (x.id === id ? r : x)));
		} catch {
			setError('Gagal memperbarui pengajuan.');
		} finally {
			setBusyId('');
		}
	}

	async function saveNote(r: RecordModel) {
		const note = await askText('Catatan admin untuk peserta:', r.admin_note || '');
		if (note === null) return;
		await update(r.id, { admin_note: note, reviewed_by: user?.id });
	}

	const visible = filter === 'all' ? requests : requests.filter((r) => r.status === filter);

	const counts: Record<string, number> = { all: requests.length };
	for (const s of REQUEST_STATUS_ORDER) counts[s] = requests.filter((r) => r.status === s).length;

	return (
		<>
			<h1>Pengajuan Layanan Usaha</h1>
			<p>Kelola seluruh pengajuan layanan dari peserta. Ubah status, tugaskan mentor, dan beri catatan.</p>

			{error && (
				<div className="mm-notice error" role="status">
					<div className="mm-notice-row"><AlertCircle size={18} /><span>{error}</span></div>
				</div>
			)}

			<div className="mm-toolbar" style={{ flexWrap: 'wrap' }}>
				<Button variant={filter === 'all' ? 'primary' : 'secondary'} className={filter === 'all' ? 'ax-teal' : ''}
				
					onClick={() => setFilter('all')}
				>
					Semua ({counts.all})
				</Button>
				{REQUEST_STATUS_ORDER.map((s) => (
					<Button variant={filter === s ? 'primary' : 'secondary'} className={filter === s ? 'ax-teal' : ''}
						key={s}
					
						onClick={() => setFilter(s)}
					>
						{REQUEST_STATUS_LABEL[s]} ({counts[s] || 0})
					</Button>
				))}
			</div>

			{loading ? (
				<p>Memuat pengajuan…</p>
			) : visible.length === 0 ? (
				<div className="mm-panel">
					<p>Tidak ada pengajuan pada status ini.</p>
				</div>
			) : (
				<div className="space-y-4">
					{visible.map((r) => {
						const svc = SERVICE_MAP[r.service];
						return (
							<div className="mm-panel" key={r.id} style={{ padding: 22 }}>
								<div className="flex flex-wrap items-start justify-between gap-3 mb-3">
									<div>
										<h2 style={{ fontSize: 17, marginBottom: 4 }}>
											{r.service_name || svc?.name || r.service}
										</h2>
										<p style={{ fontSize: 12, color: 'var(--gray)' }}>
											Peserta: <strong>{userName(r.owner)}</strong>
											{r.target_level && <> · Level dituju: {r.target_level}</>}
											{' · '}Diajukan {new Date(r.created).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
										</p>
									</div>
									<span className={`mm-chip ${toneClass(r.status)}`} style={{ border: '1px solid' }}>
										{REQUEST_STATUS_LABEL[r.status] || r.status}
									</span>
								</div>

								{r.problem && (
									<p style={{ fontSize: 13, marginBottom: 8 }}>
										<strong>Masalah:</strong> {r.problem}
									</p>
								)}
								{r.participant_note && (
									<p style={{ fontSize: 13, marginBottom: 8, color: 'var(--gray)' }}>
										<strong>Catatan peserta:</strong> {r.participant_note}
									</p>
								)}
								{r.admin_note && (
									<p className="mm-notice info" style={{ fontSize: 12 }}>
										Catatan admin: {r.admin_note}
									</p>
								)}

								<div className="mm-field-grid" style={{ marginTop: 14 }}>
									<label className="mm-field">
										<span>Status</span>
										<select
											value={r.status}
											disabled={busyId === r.id}
											onChange={(e) => update(r.id, { status: e.target.value })}
										>
											{REQUEST_STATUS_ORDER.map((s) => (
												<option key={s} value={s}>{REQUEST_STATUS_LABEL[s]}</option>
											))}
										</select>
									</label>
									<label className="mm-field">
										<span>Mentor penanggung jawab</span>
										<select
											value={r.mentor || ''}
											disabled={busyId === r.id}
											onChange={(e) => update(r.id, { mentor: e.target.value || null })}
										>
											<option value="">Belum ditugaskan</option>
											{mentors.map((m) => (
												<option key={m.id} value={m.id}>{m.name} ({m.email})</option>
											))}
										</select>
									</label>
								</div>

								<div className="mm-toolbar" style={{ marginTop: 10 }}>
									<Button variant="secondary" onClick={() => saveNote(r)} disabled={busyId === r.id}>
										Catatan admin
									</Button>
									{busyId === r.id && <Loader2 size={16} className="animate-spin" />}
									{svc && (
										<Link className="mm-textlink" to={`/layanan/${svc.id}`} target="_blank">
											Lihat layanan →
										</Link>
									)}
								</div>
							</div>
						);
					})}
				</div>
			)}

			<div className="mm-panel" style={{ marginTop: 22 }}>
				<h2 style={{ fontSize: 16 }}>Daftar Layanan</h2>
				<p style={{ fontSize: 12 }}>Referensi {SERVICES.length} layanan usaha yang tersedia.</p>
				<div className="mm-module-grid" style={{ marginTop: 12 }}>
					{SERVICES.map((s) => (
						<Link className="mm-module-card" to={`/layanan/${s.id}`} key={s.id}>
							<div className="mm-module-top">
								<span className="mm-module-num">{s.category}</span>
								<span className={`mm-module-status ${s.status === 'active' ? 'done' : 'todo'}`}>
									{s.status === 'active' ? 'Aktif' : s.status === 'coming_soon' ? 'Segera' : 'Minat'}
								</span>
							</div>
							<h3 style={{ fontSize: 14 }}>{s.name}</h3>
							<p style={{ fontSize: 11 }}>{s.targetLevel} · {s.estimate}</p>
						</Link>
					))}
				</div>
			</div>
		</>
	);
}

function toneClass(status: string): string {
	return STATUS_TONE[status] || '';
}
