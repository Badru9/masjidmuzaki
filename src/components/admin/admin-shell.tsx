import { askText, confirmAction } from '@/components/ask';
import { Button } from '@/components/arc/button/button';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { LayoutDashboard, Users, Store, CheckCircle, ClipboardCheck, Video, Rocket, Briefcase, CalendarPlus, LifeBuoy, Network, Settings } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { useAuth } from '@/hooks/use-auth';
import { completeness } from '@/lib/business';
import { modules, allLessons, finalTasks, totalFinalTasks } from '@/data/modules';
import { VideoManager } from '@/components/admin/video-manager';
import { LevelReview } from '@/components/admin/level-review';
import { ServiceRequests } from '@/components/admin/service-requests';
import { EventManager } from '@/components/admin/event-manager';
import { TicketManager } from '@/components/admin/ticket-manager';
import { NetworkManager } from '@/components/admin/network-manager';
import { ContactSettings } from '@/components/admin/contact-settings';
import { ParticipantForm } from '@/components/admin/participant-form';

const totalLessonCount = totalFinalTasks;
const menus = [
	['/admin', 'Ringkasan', LayoutDashboard],
	['/admin/peserta', 'Peserta', Users],
	['/admin/usaha', 'Usaha', Store],
	['/admin/publikasi', 'Publikasi', CheckCircle],
	['/admin/tinjauan-pelajaran', 'Tinjauan Pelajaran', ClipboardCheck],
	['/admin/level', 'Level Peserta', Rocket],
	['/admin/layanan', 'Layanan Usaha', Briefcase],
	['/admin/event', 'Event', CalendarPlus],
	['/admin/tiket', 'Tiket Bantuan', LifeBuoy],
	['/admin/jejaring', 'Jejaring', Network],
	['/admin/pengaturan-kontak', 'Pengaturan Kontak', Settings],
	['/admin/video-materi', 'Video Materi', Video],
] as const;

const pubLabel: Record<string, string> = {
	submitted: 'Menunggu', approved: 'Disetujui', revision_required: 'Perlu revisi', rejected: 'Ditolak',
};
const lessonStatusLabel: Record<string, string> = {
	not_started: 'Belum dimulai',
	in_progress: 'Draf',
	awaiting_review: 'Menunggu pemeriksaan',
	needs_revision: 'Perlu diperbaiki',
	approved: 'Disetujui',
};

export function AdminShell() {
	const { user } = useAuth();
	const { pathname } = useLocation();
	const [users, setUsers] = useState<RecordModel[]>([]);
	const [businesses, setBusinesses] = useState<RecordModel[]>([]);
	const [reviews, setReviews] = useState<RecordModel[]>([]);
	const [products, setProducts] = useState<RecordModel[]>([]);
	const [lessonSubs, setLessonSubs] = useState<RecordModel[]>([]);
	const [fileToken, setFileToken] = useState('');
	const [message, setMessage] = useState('');
	const [loading, setLoading] = useState(true);
	const [stageFilter, setStageFilter] = useState('all');
	const [seatFilter, setSeatFilter] = useState('all');
	const [addingParticipant, setAddingParticipant] = useState(false);

	useEffect(() => {
		Promise.all([
			pb.collection('users').getFullList({ sort: '-created' }),
			pb.collection('businesses').getFullList({ sort: '-created' }),
			pb.collection('publication_reviews').getFullList({ sort: '-submitted_at' }),
			pb.collection('catalog').getFullList(),
			pb.collection('lesson_submissions').getFullList({ sort: '-submitted_at' }),
		])
			.then(([u, b, r, p, ls]) => {
				setUsers(u);
				setBusinesses(b);
				setReviews(r);
				setProducts(p);
				setLessonSubs(ls);
			})
			.catch(() => setMessage('Data admin belum dapat dimuat. Muat ulang halaman.'))
			.finally(() => setLoading(false));
		pb.files.getToken().then(setFileToken).catch(() => {});
	}, []);

	const page = pathname.replace('/admin', '').replace('/', '');
	const participants = users.filter((u) => u.role !== 'admin' && !u.is_demo);
	const visibleParticipants = participants.filter((u) =>
		(stageFilter === 'all' || u.business_stage === stageFilter)
		&& (seatFilter === 'all' || u.seat_status === seatFilter),
	);
	const demoUsers = users.filter((u) => u.is_demo);
	const activeParticipants = participants.filter((u) => u.participant_status === 'active').length;
	const realBusinesses = businesses.filter((b) => !b.is_demo && !b.archived);
	const draftBusinesses = realBusinesses.filter((b) => b.website_status !== 'published').length;
	const publishedBusinesses = realBusinesses.filter((b) => b.website_status === 'published').length;
	const pendingReviews = reviews.filter((r) => r.status === 'submitted').length;
	const pendingLessonReviews = lessonSubs.filter((s) => s.lesson === 'tugas-akhir' && s.status === 'awaiting_review').length;
	const demoIds = new Set(demoUsers.map((u) => u.id));
	const activeProducts = products.filter((p) => p.product_status === 'active' && !p.is_demo && !demoIds.has(p.owner)).length;

	function progressFor(userId: string) {
		const done = lessonSubs.filter((s) => s.owner === userId && s.lesson === 'tugas-akhir' && s.status === 'approved').length;
		return { done, pct: Math.round((done / totalLessonCount) * 100) };
	}

	async function reviewAction(review: RecordModel, action: 'approved' | 'revision_required' | 'rejected') {
		const note = action === 'approved'
			? ((await askText('Catatan untuk peserta (opsional)')) ?? null)
			: await askText(`Tulis catatan wajib untuk ${action === 'rejected' ? 'penolakan' : 'revisi'}:`);
		if (note === null) return;
		try {
			await pb.collection('publication_reviews').update(review.id, {
				status: action, admin_note: note, reviewed_by: user?.id, reviewed_at: new Date().toISOString(),
			});
			const bizUpdate: Record<string, unknown> = {};
			if (action === 'approved') {
				bizUpdate.website_status = 'published';
				bizUpdate.publication_status = 'approved';
				bizUpdate.published_at = new Date().toISOString();
			} else if (action === 'revision_required') {
				bizUpdate.publication_status = 'draft';
			} else {
				bizUpdate.publication_status = 'rejected';
			}
			await pb.collection('businesses').update(review.business, bizUpdate);
			const [b, r] = await Promise.all([
				pb.collection('businesses').getFullList({ sort: '-created' }),
				pb.collection('publication_reviews').getFullList({ sort: '-submitted_at' }),
			]);
			setBusinesses(b);
			setReviews(r);
			setMessage('Tinjauan disimpan.');
		} catch {
			setMessage('Gagal menyimpan tinjauan.');
		}
	}

	async function reviewLesson(sub: RecordModel, action: 'approved' | 'needs_revision') {
		const note = action === 'approved'
			? ((await askText('Catatan untuk peserta (opsional)')) ?? null)
			: await askText('Tulis catatan wajib untuk revisi:');
		if (note === null) return;
		try {
			const r = await pb.collection('lesson_submissions').update(sub.id, {
				status: action, admin_note: note, reviewed_by: user?.id, reviewed_at: new Date().toISOString(),
			});
			setLessonSubs((prev) => prev.map((s) => (s.id === sub.id ? r : s)));
			setMessage('Tinjauan pelajaran disimpan.');
		} catch {
			setMessage('Gagal menyimpan tinjauan pelajaran.');
		}
	}

	async function setStatus(userId: string, status: string) {
		try {
			await pb.collection('users').update(userId, { participant_status: status });
			setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, participant_status: status } : u)));
			setMessage('Status peserta diperbarui.');
		} catch {
			setMessage('Gagal mengubah status.');
		}
	}

	async function archiveDemo(hide: boolean) {
		const targets = businesses.filter((b) => b.is_demo);
		try {
			for (const business of targets) {
				await pb.collection('businesses').update(business.id, hide
					? { archived: true, directory_hidden: true, website_status: 'suspended' }
					: { archived: false, directory_hidden: false, website_status: 'published' });
			}
			setBusinesses((prev) => prev.map((b) => b.is_demo ? { ...b, archived: hide, directory_hidden: hide, website_status: hide ? 'suspended' : 'published' } : b));
			setMessage(hide ? 'Seluruh data demo disembunyikan dan diarsipkan.' : 'Data demo ditampilkan kembali sebagai simulasi.');
		} catch {
			setMessage('Gagal mengubah data demo.');
		}
	}

	async function suspend(business: RecordModel) {
		const next = business.website_status === 'suspended' ? 'published' : 'suspended';
		if (next === 'suspended' && !await confirmAction('Nonaktifkan website ini? Pengunjung tidak dapat melihatnya.', 'Nonaktifkan', true)) return;
		try {
			await pb.collection('businesses').update(business.id, { website_status: next });
			setBusinesses((prev) => prev.map((b) => (b.id === business.id ? { ...b, website_status: next } : b)));
		} catch {
			setMessage('Gagal mengubah status website.');
		}
	}

	return (
		<div className="app-shell">
			<aside className="sidebar">
				<h3>Panel admin</h3>
				<nav>
					{menus.map(([url, label, Icon]) => (
						<NavLink key={url} to={url} end><Icon size={17} />{label}</NavLink>
					))}
					<NavLink to="/member"><LayoutDashboard size={17} />Kembali ke Member</NavLink>
				</nav>
			</aside>
			<main className="workspace">
				{message && <p className="notice" role="status">{message}</p>}
				{loading ? <p>Memuat data admin…</p> : page === 'peserta' ? (
					<>
						<h1>Daftar Peserta</h1>
						{addingParticipant
							? <ParticipantForm onCreated={(u) => setUsers((prev) => [u, ...prev])} onClose={() => setAddingParticipant(false)} />
							: <p><Button type="button" onClick={() => setAddingParticipant(true)}>Tambah peserta</Button></p>}
						<div className="panel">
							<div className="toolbar">
								<label className="field">Tahap usaha
									<select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
										<option value="all">Semua tahap</option><option value="cari_usaha">Cari Usaha</option><option value="cari_duit">Cari Duit</option><option value="cari_tambahan">Cari Tambahan</option>
									</select>
								</label>
								<label className="field">Status kursi
									<select value={seatFilter} onChange={(e) => setSeatFilter(e.target.value)}>
										<option value="all">Semua status</option><option value="registered">Terdaftar</option><option value="waitlist">Daftar tunggu</option>
									</select>
								</label>
								<p>{visibleParticipants.length} dari {participants.length} peserta</p>
							</div>
							<div className="table-wrap">
								<table>
									<thead><tr><th>No.</th><th>Nama</th><th>WhatsApp</th><th>Kota</th><th>Tahap</th><th>Kondisi</th><th>Status kursi</th><th>Status akun</th><th>Tujuan</th><th>Bergabung</th></tr></thead>
									<tbody>
										{visibleParticipants.map((u) => {
											return (
												<tr key={u.id}>
													<td>{u.registration_number || '-'}</td>
													<td><strong>{u.name}</strong><br /><small>{u.email}</small></td>
													<td>{u.phone || '-'}</td>
													<td>{u.city || '-'}</td>
													<td>{u.business_stage === 'cari_tambahan' ? 'Cari Tambahan' : u.business_stage === 'cari_duit' ? 'Cari Duit' : 'Cari Usaha'}</td>
													<td>{String(u.business_condition || '-').replaceAll('_', ' ')}</td>
													<td>{u.seat_status === 'waitlist' ? 'Daftar tunggu' : u.seat_status === 'registered' ? 'Terdaftar' : '-'}</td>
													<td>
														<select value={u.participant_status || 'pending'} onChange={(e) => setStatus(u.id, e.target.value)}>
															<option value="pending">pending</option>
															<option value="active">active</option>
															<option value="inactive">inactive</option>
															<option value="graduated">graduated</option>
														</select>
													</td>
													<td>{u.learning_goal || '-'}</td>
													<td>{new Date(u.created).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
												</tr>
											);
										})}
									</tbody>
								</table>
							</div>
							{visibleParticipants.length === 0 && <p>Belum ada peserta pada filter ini.</p>}
						</div>
					</>
				) : page === 'usaha' ? (
					<>
						<h1>Daftar Usaha</h1>
						<div className="panel">
							<div className="table-wrap">
								<table>
									<thead><tr><th>Usaha</th><th>Slug</th><th>Pemilik</th><th>Kelengkapan</th><th>Produk aktif</th><th>Status website</th><th>Tindakan</th></tr></thead>
									<tbody>
										{businesses.map((b) => {
											const owner = users.find((u) => u.id === b.owner);
											const ap = products.filter((p) => p.owner === b.owner && p.product_status === 'active').length;
											const comp = completeness(b, ap);
											return (
												<tr key={b.id}>
													<td><strong>{b.name}</strong></td>
													<td>{b.slug}</td>
													<td>{owner?.name || '-'}</td>
													<td>{comp.pct}%</td>
													<td>{ap}</td>
													<td>{b.website_status}</td>
													<td>
														<Link to={'/usaha/' + b.slug} target="_blank">Preview</Link>
														<Button variant="secondary" size="sm" onClick={() => suspend(b)}>{b.website_status === 'suspended' ? 'Aktifkan' : 'Suspensi'}</Button>
													</td>
												</tr>
											);
										})}
									</tbody>
								</table>
							</div>
							{businesses.length === 0 && <p>Belum ada usaha.</p>}
						</div>
					</>
				) : page === 'publikasi' ? (
					<>
						<h1>Pengajuan Publikasi</h1>
						{reviews.filter((r) => r.status === 'submitted').length === 0 && <p>Tidak ada pengajuan menunggu tinjauan.</p>}
						{reviews.map((r) => {
							const biz = businesses.find((b) => b.id === r.business);
							const owner = users.find((u) => u.id === r.owner);
							const ap = products.filter((p) => p.owner === r.owner && p.product_status === 'active').length;
							const comp = completeness(biz ?? null, ap);
							return (
								<div className="panel" key={r.id}>
									<h2>{biz?.name || 'Usaha'} <span className="status">{pubLabel[r.status] || r.status}</span></h2>
									<p>Pemilik: {owner?.name} · Slug: {biz?.slug}</p>
									<p>Kelengkapan: {comp.pct}% · Produk aktif: {ap}</p>
									<p>Diajukan: {r.submitted_at ? new Date(r.submitted_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'}</p>
									{r.admin_note && <p className="notice">Catatan admin: {r.admin_note}</p>}
									<div className="toolbar">
										<Link className="button" to={'/usaha/' + biz?.slug} target="_blank">Preview</Link>
										{r.status === 'submitted' && (
											<>
												<Button className="ax-teal" onClick={() => reviewAction(r, 'approved')}>Setujui</Button>
												<Button variant="secondary" onClick={() => reviewAction(r, 'revision_required')}>Perlu revisi</Button>
												<Button variant="danger" onClick={() => reviewAction(r, 'rejected')}>Tolak</Button>
											</>
										)}
									</div>
								</div>
							);
						})}
					</>
				) : page === 'tinjauan-pelajaran' ? (
					<>
						<h1>Tinjauan Pelajaran</h1>
						{pendingLessonReviews === 0 && <p>Tidak ada pekerjaan peserta yang menunggu pemeriksaan.</p>}
						{[...lessonSubs]
							.filter((s) => s.lesson === 'tugas-akhir')
							.sort((a, b) => {
								const order = ['awaiting_review', 'needs_revision', 'in_progress', 'approved', 'not_started'];
								return order.indexOf(a.status) - order.indexOf(b.status);
							})
							.map((s) => {
								const l = allLessons.find((x) => x.moduleSlug === s.module && x.slug === s.lesson);
								const owner = users.find((u) => u.id === s.owner);
								const ftTitle = s.lesson === 'tugas-akhir' ? (finalTasks[s.module]?.title || 'Tugas Akhir') : l?.title;
								const modTitle = modules.find((m) => m.slug === s.module)?.title || s.module;
								return (
									<div className="panel" key={s.id}>
										<h2>{ftTitle || s.lesson} <span className="status">{modTitle}</span></h2>
										<p>Peserta: {owner?.name || s.owner} · Status: {lessonStatusLabel[s.status] || s.status}</p>
										{s.submitted_at && <p>Dikirim: {new Date(s.submitted_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</p>}
										{s.worksheet && (
											<>
												<h3>Lembar kerja</h3>
												<pre style={{ whiteSpace: 'pre-wrap', fontSize: 11, lineHeight: 1.7, background: '#f4f6f1', padding: 12, borderRadius: 8 }}>{s.worksheet}</pre>
											</>
										)}
										{s.evidence && <p>Bukti: <a href={fileToken ? pb.files.getURL(s, s.evidence, { token: fileToken }) : '#'} target="_blank" rel="noreferrer">Lihat bukti →</a></p>}
										{s.admin_note && <p className="notice">Catatan admin: {s.admin_note}</p>}
										<div className="toolbar">
											{s.status === 'awaiting_review' && (
												<>
													<Button className="ax-teal" onClick={() => reviewLesson(s, 'approved')}>Setujui</Button>
													<Button variant="secondary" onClick={() => reviewLesson(s, 'needs_revision')}>Perlu revisi</Button>
												</>
											)}
											{s.status === 'needs_revision' && <span className="status">Menunggu peserta memperbaiki</span>}
											{s.status === 'approved' && <span className="status">Disetujui ✓</span>}
										</div>
									</div>
								);
							})}
					</>
				) : page === 'level' ? (
					<LevelReview />
				) : page === 'layanan' ? (
					<ServiceRequests />
				) : page === 'tiket' ? (
					<TicketManager />
				) : page === 'jejaring' ? (
					<NetworkManager />
				) : page === 'pengaturan-kontak' ? (
					<ContactSettings />
				) : page === 'event' ? (
					<EventManager />
				) : page === 'video-pelajaran' || page === 'video-materi' ? (
					<VideoManager />
				) : (
					<>
						<h1>Ringkasan</h1>
						<div className="stats">
							<div className="panel">Total peserta<strong>{participants.length}</strong><span className="status">{activeParticipants} aktif</span></div>
							<div className="panel">Usaha draft<strong>{draftBusinesses}</strong><span className="status">{publishedBusinesses} terbit</span></div>
							<div className="panel">Pengajuan publikasi<strong>{pendingReviews}</strong><span className="status">menunggu tinjauan</span></div>
						</div>
						<div className="panel">
							<h2>Produk aktif</h2>
							<p>Total {activeProducts} produk aktif di usaha peserta nyata. Data demo tidak dihitung.</p>
							<p>Akun demo: {demoUsers.length}. Mereka tidak masuk hitungan peserta.</p>
							<div className="toolbar">
								<Button className="ax-teal" onClick={() => archiveDemo(true)}>Arsipkan semua demo</Button>
								<Button variant="secondary" onClick={() => archiveDemo(false)}>Tampilkan demo lagi</Button>
							</div>
							<div className="toolbar">
								<Link className="button" to="/admin/peserta">Lihat peserta</Link>
								<Link className="button" to="/admin/publikasi">Tinjau publikasi</Link>
								{pendingLessonReviews > 0 && <Link className="button" to="/admin/tinjauan-pelajaran">Tinjau pelajaran ({pendingLessonReviews})</Link>}
							</div>
						</div>
					</>
				)}
			</main>
		</div>
	);
}
