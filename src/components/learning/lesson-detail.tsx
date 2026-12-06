import { askText } from '@/components/ask';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Alert } from '@/components/arc/alert/alert';
import { Badge } from '@/components/arc/badge/badge';
import { Button } from '@/components/arc/button/button';
import { EmptyState } from '@/components/arc/empty-state/empty-state';
import { Textarea } from '@/components/arc/textarea/textarea';
import { BackLink, Page, PageHead } from '@/components/page';
import {
	modules,
	findLesson,
	nextLesson,
	prevLesson,
	finalTasks,
	FINAL_TASK_LESSON,
	isUnlocked,
	moduleCompleted,
	type SubmissionLike,
} from '@/data/modules';
import { useAuth } from '@/hooks/use-auth';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { CocopeatCasePanel } from '@/components/learning/cocopeat-case';

const statusLabel: Record<string, string> = {
	not_started: 'Belum dimulai',
	in_progress: 'Draf',
	awaiting_review: 'Menunggu pemeriksaan',
	needs_revision: 'Perlu diperbaiki',
	approved: 'Disetujui',
};
const statusTone: Record<string, 'neutral' | 'info' | 'warning' | 'success' | 'danger'> = {
	not_started: 'neutral',
	in_progress: 'info',
	awaiting_review: 'warning',
	needs_revision: 'danger',
	approved: 'success',
};

function youtubeId(url: string): string | null {
	const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([\w-]{11})/);
	return m ? m[1] : null;
}

export function LessonDetail({ moduleSlug, lessonSlug }: { moduleSlug: string; lessonSlug: string }) {
	const { isAuthed, user } = useAuth();
	const isFinal = lessonSlug === FINAL_TASK_LESSON;
	const { module: m, lesson: l } = findLesson(moduleSlug, lessonSlug);
	const finalTask = isFinal ? finalTasks[moduleSlug] : null;
	const [subs, setSubs] = useState<RecordModel[]>([]);
	const [video, setVideo] = useState<RecordModel | null>(null);
	const [extraVideo, setExtraVideo] = useState<RecordModel | null>(null);
	const [worksheet, setWorksheet] = useState('');
	const [status, setStatus] = useState('not_started');
	const [adminNote, setAdminNote] = useState('');
	const [subId, setSubId] = useState('');
	const [evidenceUrl, setEvidenceUrl] = useState('');
	const [evidenceName, setEvidenceName] = useState('');
	const [message, setMessage] = useState('');
	const [busy, setBusy] = useState(false);
	const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

	const moduleIdx = modules.findIndex((x) => x.slug === moduleSlug);
	const prevL = isFinal
		? (m ? { module: m, lesson: m.lessons[m.lessons.length - 1] } : null)
		: prevLesson(moduleSlug, lessonSlug);
	const locked = isAuthed && !isUnlocked(subs as SubmissionLike[], moduleSlug, lessonSlug);
	const nextL = isFinal
		? (moduleIdx >= 0 && moduleIdx < modules.length - 1
			? { module: modules[moduleIdx + 1], lesson: modules[moduleIdx + 1].lessons[0] }
			: null)
		: nextLesson(moduleSlug, lessonSlug);

	useEffect(() => {
		setWorksheet('');
		setStatus('not_started');
		setAdminNote('');
		setSubId('');
		setEvidenceUrl('');
		setEvidenceName('');
		setMessage('');
		setSaveState('idle');
		if (!isAuthed || !user) return;
		Promise.all([
			pb.collection('lesson_submissions').getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) }),
			pb.collection('lesson_videos').getFullList({ filter: pb.filter('module = {:m}', { m: moduleSlug }) }),
		])
			.then(async ([s, vids]) => {
				setSubs(s);
				const cur = s.find((x) => x.module === moduleSlug && x.lesson === lessonSlug);
				if (cur) {
					setSubId(cur.id);
					setWorksheet(cur.worksheet || '');
					setStatus(cur.status || 'not_started');
					setAdminNote(cur.admin_note || '');
					if (cur.evidence) {
						try {
							const token = await pb.files.getToken();
							setEvidenceUrl(pb.files.getURL(cur, cur.evidence, { token }));
						} catch {
							setEvidenceUrl(pb.files.getURL(cur, cur.evidence));
						}
						setEvidenceName(typeof cur.evidence === 'string' ? cur.evidence : '');
					}
				}
				const visible = vids.filter((x) => x.lesson === lessonSlug && x.visible);
				setVideo(visible.find((x) => x.kind !== 'extra') ?? visible[0] ?? null);
				setExtraVideo(visible.find((x) => x.kind === 'extra') ?? null);
			})
			.catch(() => setMessage('Data pelajaran belum dapat dimuat.'));
	}, [moduleSlug, lessonSlug, isAuthed, user]);

	function scheduleSave(text: string) {
		if (!isAuthed || !user || locked) return;
		if (status === 'awaiting_review' || status === 'approved') return;
		setSaveState('saving');
		if (timer.current) clearTimeout(timer.current);
		timer.current = setTimeout(async () => {
			try {
				const nextStatus = status === 'not_started' ? 'in_progress' : status;
				if (subId) {
					const r = await pb.collection('lesson_submissions').update(subId, { worksheet: text, status: nextStatus });
					setStatus(r.status);
				} else {
					const r = await pb.collection('lesson_submissions').create({
						owner: user.id, module: moduleSlug, lesson: lessonSlug, worksheet: text, status: 'in_progress',
					});
					setSubId(r.id);
					setStatus('in_progress');
					setSubs((prev) => [...prev, r]);
				}
				setSaveState('saved');
			} catch {
				setSaveState('idle');
				setMessage('Gagal menyimpan lembar kerja.');
			}
		}, 1000);
	}

	async function submitForReview() {
		if (!isAuthed || !user || !subId) {
			setMessage('Simpan pekerjaan dahulu sebelum mengirim untuk diperiksa.');
			return;
		}
		setBusy(true);
		setMessage('');
		try {
			const r = await pb.collection('lesson_submissions').update(subId, {
				status: 'awaiting_review', submitted_at: new Date().toISOString(),
			});
			setStatus('awaiting_review');
			setSubs((prev) => prev.map((s) => (s.id === r.id ? r : s)));
			setMessage('Tugas akhir dikirim untuk diperiksa admin. Kamu akan melihat catatan admin di sini.');
		} catch {
			setMessage('Gagal mengirim tugas akhir.');
		} finally {
			setBusy(false);
		}
	}

	async function uploadEvidence(file: File) {
		if (!isAuthed || !user || locked) return;
		if (status === 'awaiting_review' || status === 'approved') {
			setMessage('Tidak dapat mengunggah bukti setelah tugas dikirim atau disetujui.');
			return;
		}
		setBusy(true);
		setMessage('');
		try {
			const fd = new FormData();
			fd.append('evidence', file);
			fd.append('module', moduleSlug);
			fd.append('lesson', lessonSlug);
			fd.append('owner', user.id);
			fd.append('worksheet', worksheet);
			fd.append('status', subId ? status : 'in_progress');
			let r: RecordModel;
			if (subId) {
				r = await pb.collection('lesson_submissions').update(subId, fd);
			} else {
				r = await pb.collection('lesson_submissions').create(fd);
				setSubId(r.id);
			}
			setStatus(r.status);
			if (r.evidence) {
				try {
					const token = await pb.files.getToken();
					setEvidenceUrl(pb.files.getURL(r, r.evidence, { token }));
				} catch {
					setEvidenceUrl(pb.files.getURL(r, r.evidence));
				}
				setEvidenceName(typeof r.evidence === 'string' ? r.evidence : '');
			}
			setSubs((prev) => {
				const exists = prev.some((s) => s.id === r.id);
				return exists ? prev.map((s) => (s.id === r.id ? r : s)) : [...prev, r];
			});
			setMessage('Bukti berhasil diunggah.');
		} catch {
			setMessage('Gagal mengunggah bukti. Pastikan file gambar atau PDF, maksimal 5MB.');
		} finally {
			setBusy(false);
		}
	}

	if (!m || (!l && !isFinal)) {
		return (
			<Page>
				<EmptyState title="Pelajaran tidak ditemukan" description="Alamatnya mungkin salah." action={<Link className="ax-link-button" to="/belajar">Lihat materi belajar</Link>} />
			</Page>
		);
	}

	const ytId = video?.url ? youtubeId(video.url) : null;
	const extraId = extraVideo?.url ? youtubeId(extraVideo.url) : null;
	const title = isFinal ? finalTask!.title : l!.title;
	const summary = isFinal ? finalTask!.summary : l!.summary;
	const steps = isFinal ? finalTask!.steps : l!.steps;
	const evidenceReq = isFinal ? finalTask!.evidence : l!.evidence;
	const duration = isFinal ? 'Tugas Akhir' : l!.duration;
	const moduleDone = moduleCompleted(subs as SubmissionLike[], moduleSlug);
	const readOnly = status === 'awaiting_review' || status === 'approved';

	return (
		<Page size="narrow">
			<BackLink to={'/belajar/' + moduleSlug}>{m.title}</BackLink>
			<PageHead title={title}>{summary}</PageHead>
			<p className="ax-muted">{isFinal ? 'Tugas akhir modul' : `Modul ${m.title}, perkiraan ${duration}`}</p>

			{locked && (
				<Alert tone="warning" title={isFinal ? 'Tugas akhir terkunci' : 'Pelajaran terkunci'}>
					{isFinal
						? 'Selesaikan dan simpan semua pelajaran di modul ini untuk membukanya.'
						: 'Simpan lembar kerja pelajaran sebelumnya untuk membukanya.'}
				</Alert>
			)}
			{isFinal && <Alert tone="info" title="Wajib diperiksa admin">Tugas akhir modul {m.title} harus disetujui admin untuk menyelesaikan modul.</Alert>}

			{!isFinal && (
				<section className="ax-card">
					<h2>Video pendamping</h2>
					{ytId ? (
						<div className="ax-video">
							<iframe
								loading="lazy"
								src={'https://www.youtube-nocookie.com/embed/' + ytId + '?autoplay=0'}
								title={video?.title || title}
								allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
								allowFullScreen
							/>
						</div>
					) : (
						<p className="ax-muted">Video pendamping sedang dikurasi. Silakan lanjutkan langkah praktik.</p>
					)}
					{video && <p>{video.title}, {video.channel || 'channel menyusul'}, {video.duration || 'durasi menyusul'}</p>}
					{video?.summary && <p>{video.summary}</p>}
					{video?.highlights && <p>Hal penting: {video.highlights}</p>}
					{video?.practice_task && <p>Tugas praktik: {video.practice_task}</p>}
					{extraId && (
						<div className="ax-video">
							<iframe loading="lazy" src={'https://www.youtube-nocookie.com/embed/' + extraId + '?autoplay=0'} title={extraVideo?.title || 'Video tambahan'} allowFullScreen />
						</div>
					)}
					{isAuthed && (
						<Button variant="ghost" size="sm" onClick={async () => {
							const note = await askText('Apa yang bermasalah pada video ini?');
							if (!note) return;
							try {
								await pb.collection('video_reports').create({ owner: user?.id, module: moduleSlug, lesson: lessonSlug, note });
								setMessage('Laporan terkirim. Admin akan meninjau video ini.');
							} catch {
								setMessage('Laporan belum terkirim. Coba lagi.');
							}
						}}>Laporkan video bermasalah</Button>
					)}
					<p className="ax-muted">Menonton video tidak otomatis menyelesaikan materi.</p>
				</section>
			)}

			<section className="ax-card">
				<h2>Langkah praktik</h2>
				<ol className="ax-steps">{steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
				{!isFinal && (
					<>
						<h3>Contoh</h3>
						<p>{l!.example}</p>
						<h3>Kesalahan yang perlu dihindari</h3>
						<ul className="ax-steps">{l!.mistakes.map((item, i) => <li key={i}>{item}</li>)}</ul>
					</>
				)}
			</section>

			<section className="ax-card">
				<h2>Lembar kerja</h2>
				<p>Bukti yang harus dikumpulkan: {evidenceReq}</p>
				<Textarea
					label="Catatan hasil praktik"
					rows={7}
					value={worksheet}
					onChange={(e) => { setWorksheet(e.target.value); scheduleSave(e.target.value); }}
					placeholder="Tuliskan hasil praktik Anda di sini"
					disabled={!isAuthed || locked || readOnly}
				/>
				<div className="ax-tags">
					<div className="ax-primary"><Button onClick={() => scheduleSave(worksheet)} disabled={!isAuthed || locked || busy || readOnly}>Simpan pekerjaan</Button></div>
					<span role="status">
						{isAuthed && saveState === 'saving' && <Badge tone="info">Menyimpan</Badge>}
						{isAuthed && saveState === 'saved' && <Badge tone="success">Tersimpan</Badge>}
					</span>
					{!isAuthed && <span className="ax-muted">Masuk untuk menyimpan</span>}
					{status === 'awaiting_review' && <Badge tone="warning">Terkunci, menunggu pemeriksaan</Badge>}
					{status === 'approved' && <Badge tone="success">Terkunci, sudah disetujui</Badge>}
				</div>
				{!isFinal && isAuthed && !locked && !readOnly && (
					<p className="ax-muted">Cukup simpan untuk lanjut ke pelajaran berikutnya. Tidak perlu persetujuan admin.</p>
				)}
			</section>

			<section className="ax-card">
				<h2>Unggah bukti</h2>
				<p className="ax-muted">Gambar (JPG, PNG, WebP) atau PDF, maksimal 5 MB. File dilindungi, hanya Anda dan admin yang dapat membukanya.</p>
				{evidenceUrl && (
					<Alert tone="success" title="Bukti terunggah">
						{evidenceName} <a className="ax-text-link" href={evidenceUrl} target="_blank" rel="noreferrer">Lihat berkas</a>
					</Alert>
				)}
				<label className="ax-form">
					<span>Pilih berkas bukti</span>
					<input
						type="file"
						accept="image/jpeg,image/png,image/webp,application/pdf"
						onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadEvidence(f); }}
						disabled={!isAuthed || locked || busy || readOnly}
					/>
				</label>
			</section>

			<section className="ax-card">
				<h2>Status dan pengiriman</h2>
				<p className="ax-tags">Status <Badge tone={statusTone[status]}>{statusLabel[status]}</Badge></p>
				{adminNote && <Alert tone="info" title="Catatan admin">{adminNote}</Alert>}
				{status === 'needs_revision' && <Alert tone="danger" title="Perlu diperbaiki">Perbaiki pekerjaan Anda, lalu kirim ulang.</Alert>}
				{status === 'approved' && <Alert tone="success" title="Tugas akhir disetujui" />}
				{isFinal && (status === 'in_progress' || status === 'needs_revision' || status === 'not_started') && (
					<div className="ax-primary">
						<Button onClick={submitForReview} loading={busy} disabled={!isAuthed || locked || !subId}>Kirim tugas akhir</Button>
					</div>
				)}
			</section>

			{isFinal && <CocopeatCasePanel moduleSlug={moduleSlug} />}

			{message && <Alert tone="info" title={message} />}

			<nav className="ax-split-links" aria-label="Navigasi pelajaran">
				{prevL ? (
					<Link className="ax-link-button" to={'/belajar/' + prevL.module.slug + '/' + prevL.lesson.slug}><ArrowLeft aria-hidden="true" size={16} />{prevL.lesson.title}</Link>
				) : <span />}
				{nextL && (!isFinal || moduleDone) && (
					<Link className="ax-link-button primary" to={'/belajar/' + nextL.module.slug + '/' + nextL.lesson.slug}>
						{isFinal ? 'Modul berikutnya' : 'Pelajaran berikutnya'}<ArrowRight aria-hidden="true" size={16} />
					</Link>
				)}
			</nav>
		</Page>
	);
}
