import { Button } from '@/components/arc/button/button';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import {
	ArrowRight, CheckCircle2, Circle, Lock, Loader2, AlertCircle, Upload,
	Trophy, Clock, ChevronRight, FileText,
} from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { useAuth } from '@/hooks/use-auth';
import { LEVELS, levelDef, nextLevel } from '@/data/levels';
import {
	levelRequirements, autoRequirementsMet, requirementProgress,
	profileCompleteness,
} from '@/lib/level';

export function LevelPage() {
	const { user, isLoading } = useAuth();
	const [business, setBusiness] = useState<RecordModel | null>(null);
	const [products, setProducts] = useState<RecordModel[]>([]);
	const [progress, setProgress] = useState<RecordModel | null>(null);
	const [verification, setVerification] = useState<RecordModel | null>(null);
	const [history, setHistory] = useState<RecordModel[]>([]);
	const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);
	const [note, setNote] = useState('');
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState('');
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!user) return;
		Promise.all([
			pb.collection('businesses').getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) }),
			pb.collection('catalog').getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) }),
			pb.collection('level_progress').getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) }),
			pb.collection('level_history').getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }), sort: '-created' }),
		])
			.then(async ([b, p, lp, lh]) => {
				setBusiness(b[0] ?? null);
				setProducts(p);
				setProgress(lp[0] ?? null);
				setHistory(lh);
				const curLevel = lp[0]?.current_level ?? 1;
				const targetLevel = curLevel + 1;
				const vers = await pb.collection('level_verifications').getFullList({
					filter: pb.filter('owner = {:id} && target_level = {:t}', { id: user.id, t: targetLevel }),
					sort: '-created',
				});
				setVerification(vers[0] ?? null);
			})
			.catch(() => setMessage('Data level belum dapat dimuat. Muat ulang halaman.'))
			.finally(() => setLoading(false));
	}, [user]);

	if (isLoading || loading) {
		return (
			<main className="mm-main mm-learn">
				<div className="mm-skeleton mm-skel-block" />
				<div className="mm-skeleton mm-skel-block" />
			</main>
		);
	}

	if (!user) {
		return (
			<main className="mm-main mm-learn">
				<div className="mm-notice warn"><span>Masuk untuk melihat perjalanan level Anda.</span></div>
				<Link className="mm-btn" to="/login">Masuk</Link>
			</main>
		);
	}

	const currentLevel = progress?.current_level ?? 1;
	const verifStatus = progress?.verification_status ?? 'not_submitted';
	const curDef = levelDef(currentLevel)!;
	const nxt = nextLevel(currentLevel);
	const profile = profileCompleteness(user, business);
	const level1Open = profile.pct >= 80 && !!user.verified;
	const reqs = currentLevel === 1
		? levelRequirements(user, business, products, verification)
		: [];
	const autoMet = currentLevel === 1 ? autoRequirementsMet(reqs) : false;
	const reqPct = currentLevel === 1 ? requirementProgress(reqs) : 0;
	const canSubmit = currentLevel === 1 && autoMet && verifStatus !== 'pending' && verifStatus !== 'approved' && level1Open;
	const readOnly = verifStatus === 'pending' || verifStatus === 'approved';

	async function submitVerification() {
		if (!user || !progress) return;
		if (evidenceFiles.length === 0) {
			setMessage('Unggah minimal satu bukti praktik (praktik penawaran atau transaksi pertama).');
			return;
		}
		setBusy(true);
		setMessage('');
		try {
			const fd = new FormData();
			fd.append('owner', user.id);
			fd.append('target_level', String(currentLevel + 1));
			fd.append('status', 'pending');
			fd.append('participant_note', note);
			fd.append('submitted_at', new Date().toISOString());
			evidenceFiles.forEach((f) => fd.append('evidence', f));
			await pb.collection('level_verifications').create(fd);
			setMessage('Pengajuan naik level terkirim. Admin akan memeriksa bukti praktik Anda.');
			setEvidenceFiles([]);
			setNote('');
			const vers = await pb.collection('level_verifications').getFullList({
				filter: pb.filter('owner = {:id} && target_level = {:t}', { id: user.id, t: currentLevel + 1 }),
				sort: '-created',
			});
			setVerification(vers[0] ?? null);
			const lp = await pb.collection('level_progress').getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) });
			setProgress(lp[0] ?? null);
		} catch {
			setMessage('Gagal mengirim pengajuan. Coba lagi.');
		} finally {
			setBusy(false);
		}
	}

	return (
		<main className="mm-main mm-learn">
			<h1>Naik Level</h1>
			<p>Tiga level sederhana: mulai berjualan, tumbuh & tersistem, lalu bermitra & berdampak. Kenaikan level memerlukan tugas, bukti praktik, dan persetujuan admin, bukan sekadar menonton materi.</p>

			{/* Level track */}
			<div className="mm-level-track">
				{LEVELS.map((l) => {
					const reached = l.level <= currentLevel;
					const isCurrent = l.level === currentLevel;
					const locked = l.level > currentLevel;
					return (
						<div key={l.level} className={`mm-level-pill ${isCurrent ? 'current' : ''} ${locked ? 'locked' : ''} ${reached ? 'reached' : ''}`}>
							<div className="mm-level-pill-num">
								{reached ? <CheckCircle2 size={18} aria-hidden="true" /> : locked ? <Lock size={16} aria-hidden="true" /> : <Trophy size={18} aria-hidden="true" />}
								<span>L{l.level}</span>
							</div>
							<div className="mm-level-pill-body">
								<strong>{l.title}</strong>
								<small>{locked ? 'Segera Hadir' : isCurrent ? 'Sedang berjalan' : 'Selesai'}</small>
							</div>
						</div>
					);
				})}
			</div>

			{/* Profile completeness gate */}
			{!level1Open && currentLevel === 1 && (
				<div className="mm-notice warn">
					<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>Level 1 terkunci. Kelengkapan profil {profile.pct}% (perlu minimal 80%){!user.verified ? ' dan email belum terverifikasi' : ''}. <Link className="mm-textlink" to="/member/pengaturan" style={{ display: 'inline-flex' }}>Lengkapi profil →</Link></span></div>
				</div>
			)}

			{/* Current level detail */}
			<section className="mm-panel">
				<div className="mm-level-head">
					<div>
						<div className="mm-eyebrow" style={{ margin: 0 }}>Level {currentLevel} · Sedang Berjalan</div>
						<h2 style={{ margin: '6px 0 4px' }}>{curDef.title}</h2>
						<p style={{ margin: 0 }}>{curDef.goal}</p>
					</div>
					<div className="mm-level-pct">
						<strong>{reqPct}%</strong>
						<small>progres syarat</small>
						<div className="mm-bar" style={{ marginTop: 8 }}><span style={{ width: `${reqPct}%` }} /></div>
					</div>
				</div>

				{currentLevel === 1 && (
					<>
						<h3 style={{ marginTop: 22 }}>Daftar Persyaratan</h3>
						<ul className="mm-req-list">
							{reqs.map((r) => (
								<li key={r.id} className={r.ok ? 'done' : 'todo'}>
									<span className="mm-req-icon">
										{r.ok ? <CheckCircle2 size={18} aria-hidden="true" /> : <Circle size={18} aria-hidden="true" />}
									</span>
									<div className="mm-req-body">
										<strong>{r.label}</strong>
										<small>{r.hint}</small>
										{!r.ok && (
											<span className="mm-req-help">
												{r.reason} {r.action && <span className="mm-req-action">{r.action}</span>}
											</span>
										)}
									</div>
									{r.type === 'evidence' && <span className="mm-req-tag">Bukti</span>}
								</li>
							))}
						</ul>

						{/* Evidence upload + submission */}
						<h3 style={{ marginTop: 22 }}>Bukti Praktik & Pengajuan</h3>
						{verifStatus === 'pending' && (
							<div className="mm-notice info"><div className="mm-notice-row"><Clock size={18} aria-hidden="true" /><span>Pengajuan Anda sedang menunggu verifikasi admin. Anda akan melihat catatan admin di sini.</span></div></div>
						)}
						{verifStatus === 'approved' && (
							<div className="mm-notice success"><div className="mm-notice-row"><CheckCircle2 size={18} aria-hidden="true" /><span>Level 1 telah diverifikasi. Selamat, Anda naik ke Level 2!</span></div></div>
						)}
						{verifStatus === 'rejected' && (
							<div className="mm-notice error"><div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>Pengajuan ditolak. Perbaiki sesuai catatan admin, lalu ajukan ulang.</span></div></div>
						)}
						{verification?.admin_note && (
							<div className="mm-notice info"><div className="mm-notice-row"><FileText size={18} aria-hidden="true" /><span>Catatan admin: {verification.admin_note}</span></div></div>
						)}

						{!readOnly && (
							<>
								<label className="mm-field" style={{ marginBottom: 12 }}>
									<span>Unggah bukti praktik (praktik penawaran & transaksi pertama)</span>
									<input
										className="mm-input"
										type="file"
										multiple
										accept="image/jpeg,image/png,image/webp,application/pdf"
										onChange={(e) => setEvidenceFiles(Array.from(e.target.files ?? []))}
										disabled={!canSubmit || busy}
									/>
									<span className="mm-hint">Gambar (JPG/PNG/WebP) atau PDF, maksimal 5MB per file.</span>
								</label>
								<label className="mm-field" style={{ marginBottom: 12 }}>
									<span>Catatan untuk admin (opsional)</span>
									<textarea className="mm-worksheet" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Jelaskan singkat praktik yang sudah Anda lakukan…" disabled={!canSubmit || busy} />
								</label>
								{!canSubmit && !readOnly && (
									<div className="mm-notice warn"><div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>{!level1Open ? 'Profil belum mencapai 80% atau email belum terverifikasi.' : !autoMet ? 'Selesaikan dulu seluruh syarat otomatis (profil, usaha, produk, WhatsApp, Maps, website, marketplace).' : 'Tidak dapat mengajukan saat ini.'}</span></div></div>
								)}
								<div className="mm-toolbar">
									<Button className="ax-teal" onClick={submitVerification} disabled={!canSubmit || busy}>
										{busy ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Mengirim…</> : <><Upload size={16} aria-hidden="true" /> Ajukan Verifikasi Naik Level</>}
									</Button>
								</div>
							</>
						)}
					</>
				)}

				{currentLevel > 1 && (
					<div className="mm-notice info"><span>Anda berada di Level {currentLevel}. Persyaratan level berikutnya akan tersedia segera.</span></div>
				)}
			</section>

			{/* Next level preview */}
			{nxt && (
				<section className="mm-panel mm-level-next">
					<h2>{nxt.title} <span className="mm-chip warn">Segera Hadir</span></h2>
					<p>{nxt.goal}</p>
					<p className="mm-hint">Level ini terkunci sampai Anda lulus & diverifikasi pada Level {currentLevel}.</p>
				</section>
			)}

			{/* History */}
			{history.length > 0 && (
				<section className="mm-panel">
					<h2>Riwayat Perubahan Level</h2>
					<ul className="mm-history-list">
						{history.map((h) => (
							<li key={h.id}>
								<span className={`mm-history-action ${h.action}`}>{h.action === 'advanced' ? 'Naik level' : h.action === 'rejected' ? 'Ditolak' : 'Reset'}</span>
								<span className="mm-history-levels">{h.from_level ? `L${h.from_level}` : '-'} → {h.to_level ? `L${h.to_level}` : '-'}</span>
								{h.note && <small>{h.note}</small>}
							</li>
						))}
					</ul>
				</section>
			)}

			{message && (
				<div className="mm-notice info" role="status"><div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>{message}</span></div></div>
			)}

			<div className="mm-toolbar" style={{ justifyContent: 'space-between' }}>
				<Link className="mm-textlink" to="/member"><ChevronRight size={15} aria-hidden="true" style={{ transform: 'rotate(180deg)' }} /> Area Peserta</Link>
				<Link className="mm-textlink" to="/belajar">Lanjut belajar <ArrowRight size={15} aria-hidden="true" /></Link>
			</div>
		</main>
	);
}
