import { askText } from '@/components/ask';
import { Button } from '@/components/arc/button/button';
import { useEffect, useState, Fragment } from 'react';
import type { RecordModel } from 'pocketbase';
import { CheckCircle2, XCircle, Loader2, ChevronDown, ChevronRight } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { useAuth } from '@/hooks/use-auth';
import { levelRequirements, profileCompleteness, LEVEL_LABEL } from '@/lib/level';

export function LevelReview() {
	const { user } = useAuth();
	const [users, setUsers] = useState<RecordModel[]>([]);
	const [progress, setProgress] = useState<RecordModel[]>([]);
	const [verifications, setVerifications] = useState<RecordModel[]>([]);
	const [businesses, setBusinesses] = useState<RecordModel[]>([]);
	const [products, setProducts] = useState<RecordModel[]>([]);
	const [history, setHistory] = useState<RecordModel[]>([]);
	const [fileToken, setFileToken] = useState('');
	const [message, setMessage] = useState('');
	const [loading, setLoading] = useState(true);
	const [expanded, setExpanded] = useState<string | null>(null);
	const [busyId, setBusyId] = useState('');

	useEffect(() => {
		Promise.all([
			pb.collection('users').getFullList({ sort: '-created' }),
			pb.collection('level_progress').getFullList(),
			pb.collection('level_verifications').getFullList({ sort: '-created' }),
			pb.collection('businesses').getFullList(),
			pb.collection('catalog').getFullList(),
			pb.collection('level_history').getFullList({ sort: '-created' }),
		])
			.then(([u, lp, lv, b, p, lh]) => {
				setUsers(u);
				setProgress(lp);
				setVerifications(lv);
				setBusinesses(b);
				setProducts(p);
				setHistory(lh);
			})
			.catch(() => setMessage('Data level belum dapat dimuat.'))
			.finally(() => setLoading(false));
		pb.files.getToken().then(setFileToken).catch(() => {});
	}, []);

	const participants = users.filter((u) => u.role !== 'admin' && !u.is_demo);
	const pending = verifications.filter((v) => v.status === 'pending');

	function progFor(userId: string) {
		return progress.find((p) => p.owner === userId) ?? null;
	}
	function verFor(userId: string) {
		return verifications.find((v) => v.owner === userId && v.status === 'pending');
	}
	function histFor(userId: string) {
		return history.filter((h) => h.owner === userId);
	}

	async function review(ver: RecordModel, action: 'approved' | 'rejected') {
		const note = action === 'approved'
			? ((await askText('Catatan untuk peserta (opsional)')) ?? null)
			: await askText('Tulis alasan penolakan (wajib):');
		if (note === null) return;
		setBusyId(ver.id);
		try {
			await pb.collection('level_verifications').update(ver.id, {
				status: action, admin_note: note, reviewed_by: user?.id, reviewed_at: new Date().toISOString(),
			});
			const lv = await pb.collection('level_verifications').getFullList({ sort: '-created' });
			setVerifications(lv);
			const lp = await pb.collection('level_progress').getFullList();
			setProgress(lp);
			const lh = await pb.collection('level_history').getFullList({ sort: '-created' });
			setHistory(lh);
			setMessage(action === 'approved' ? 'Kenaikan level disetujui.' : 'Pengajuan ditolak.');
		} catch {
			setMessage('Gagal menyimpan tinjauan level.');
		} finally {
			setBusyId('');
		}
	}

	if (loading) return <p>Memuat data level…</p>;

	return (
		<>
			<h1>Tinjauan Level Peserta</h1>
			<p>Pengajuan naik level memerlukan bukti praktik dan persetujuan admin. Level 2 & 3 tetap terkunci sampai peserta lulus & diverifikasi.</p>
			{message && <p className="notice" role="status">{message}</p>}

			{pending.length > 0 && (
				<div className="panel">
					<h2>Menunggu Verifikasi ({pending.length})</h2>
					{pending.map((v) => {
						const owner = users.find((u) => u.id === v.owner);
						const biz = businesses.find((b) => b.owner === v.owner);
						const prods = products.filter((p) => p.owner === v.owner);
						const reqs = levelRequirements(owner ?? null, biz ?? null, prods, v);
						const ev = Array.isArray(v.evidence) ? v.evidence : (v.evidence ? [v.evidence] : []);
						return (
							<div key={v.id} style={{ border: '1px solid #dce3d7', borderRadius: 10, padding: 16, marginBottom: 14 }}>
								<h3 style={{ margin: '0 0 6px' }}>{owner?.name || 'Peserta'} → Level {v.target_level}</h3>
								<p style={{ fontSize: 12 }}>Email: {owner?.email} · Diajukan: {v.submitted_at ? new Date(v.submitted_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'}</p>
								{v.participant_note && <p style={{ fontSize: 12 }}>Catatan peserta: {v.participant_note}</p>}
								<div style={{ margin: '10px 0' }}>
									<strong style={{ fontSize: 12 }}>Status syarat:</strong>
									<ul style={{ fontSize: 11, lineHeight: 1.9, marginTop: 6 }}>
										{reqs.map((r) => <li key={r.id}>{r.ok ? '✓' : '✗'} {r.label}</li>)}
									</ul>
								</div>
								{ev.length > 0 && (
									<div style={{ margin: '10px 0' }}>
										<strong style={{ fontSize: 12 }}>Bukti praktik:</strong>
										<ul style={{ fontSize: 12, marginTop: 6 }}>
											{ev.map((f: string, i: number) => (
												<li key={i}><a href={fileToken ? pb.files.getURL(v, f, { token: fileToken }) : '#'} target="_blank" rel="noreferrer">Lihat bukti {i + 1} →</a></li>
											))}
										</ul>
									</div>
								)}
								<div className="toolbar">
									<Button className="ax-teal" onClick={() => review(v, 'approved')} disabled={busyId === v.id}>{busyId === v.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />} Setujui</Button>
									<Button variant="danger" onClick={() => review(v, 'rejected')} disabled={busyId === v.id}><XCircle size={14} /> Tolak</Button>
								</div>
							</div>
						);
					})}
				</div>
			)}
			{pending.length === 0 && <p>Tidak ada pengajuan naik level yang menunggu.</p>}

			<div className="panel">
				<h2>Daftar Peserta & Level</h2>
				<div className="table-wrap">
					<table>
						<thead><tr><th>Nama</th><th>Level</th><th>Status Verifikasi</th><th>Kelengkapan Profil</th><th>Detail</th></tr></thead>
						<tbody>
							{participants.map((u) => {
								const p = progFor(u.id);
								const biz = businesses.find((b) => b.owner === u.id);
								const prof = profileCompleteness(u, biz ?? null);
								const isOpen = expanded === u.id;
								return (
									<Fragment key={u.id}>
										<tr>
											<td><strong>{u.name}</strong><br /><small>{u.email}</small></td>
											<td>{p?.current_level ?? 1}</td>
											<td>{LEVEL_LABEL[(p?.verification_status as keyof typeof LEVEL_LABEL) ?? 'not_submitted']}</td>
											<td>{prof.pct}%</td>
											<td>
												<Button variant="secondary" size="sm" onClick={() => setExpanded(isOpen ? null : u.id)}>{isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</Button>
											</td>
										</tr>
										{isOpen && (
											<tr key={u.id + '-d'}>
												<td colSpan={5} style={{ background: 'var(--surface-muted)' }}>
													<strong>Riwayat level:</strong>
													{histFor(u.id).length === 0 ? <span style={{ marginLeft: 8, fontSize: 12 }}>Belum ada perubahan.</span> : (
														<ul style={{ fontSize: 12, marginTop: 6 }}>
															{histFor(u.id).map((h) => (
																<li key={h.id}>{h.action === 'advanced' ? 'Naik' : h.action === 'rejected' ? 'Ditolak' : 'Reset'}: L{h.from_level || '?'} → L{h.to_level || '?'}, {h.note || 'tanpa catatan'} · {new Date(h.created).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</li>
															))}
														</ul>
													)}
												</td>
											</tr>
										)}
									</Fragment>
								);
							})}
						</tbody>
					</table>
				</div>
				{participants.length === 0 && <p>Belum ada peserta.</p>}
			</div>
		</>
	);
}
