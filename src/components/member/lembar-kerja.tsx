import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { FileText, ArrowRight, AlertCircle } from 'lucide-react';
import { allLessons, finalTasks, FINAL_TASK_LESSON, type SubmissionLike } from '@/data/modules';

const statusLabel: Record<string, string> = {
	not_started: 'Belum dimulai',
	in_progress: 'Draf',
	awaiting_review: 'Menunggu pemeriksaan',
	needs_revision: 'Perlu diperbaikan',
	approved: 'Disetujui',
};

const statusCls: Record<string, string> = {
	not_started: 's-idle',
	in_progress: 's-progress',
	awaiting_review: 's-review',
	needs_revision: 's-revise',
	approved: 's-approved',
};

export function LembarKerja({ subs, loading }: { subs: RecordModel[]; loading: boolean }) {
	if (loading) {
		return (
			<>
				<h1>Lembar Kerja</h1>
				<div className="mm-skeleton mm-skel-block" />
				<div className="mm-skeleton mm-skel-block" />
			</>
		);
	}

	// Build a list of all lessons + final tasks with their submission status.
	type Row = { moduleSlug: string; lesson: string; title: string; moduleTitle: string; status: string; isFinal: boolean };
	const rows: Row[] = [];
	for (const m of allLessons) {
		const sub = subs.find((s) => s.module === m.moduleSlug && s.lesson === m.slug);
		rows.push({
			moduleSlug: m.moduleSlug, lesson: m.slug, title: m.title,
			moduleTitle: m.moduleTitle, status: sub?.status || 'not_started', isFinal: false,
		});
	}
	// Final tasks
	for (const [slug, ft] of Object.entries(finalTasks)) {
		const sub = subs.find((s) => s.module === slug && s.lesson === FINAL_TASK_LESSON);
		const mod = allLessons.find((l) => l.moduleSlug === slug);
		rows.push({
			moduleSlug: slug, lesson: FINAL_TASK_LESSON, title: ft.title,
			moduleTitle: mod?.moduleTitle || slug, status: sub?.status || 'not_started', isFinal: true,
		});
	}

	const inProgress = rows.filter((r) => r.status === 'in_progress' || r.status === 'awaiting_review' || r.status === 'needs_revision');
	const notStarted = rows.filter((r) => r.status === 'not_started');
	const approved = rows.filter((r) => r.status === 'approved');

	return (
		<>
			<h1>Lembar Kerja</h1>
			<p>Semua lembar kerja dan tugas akhir Anda dalam satu daftar. Klik untuk melanjutkan atau mengumpulkan.</p>

			{inProgress.length > 0 && (
				<div className="mm-panel">
					<h2>Sedang Dikerjakan</h2>
					<div className="mm-ws-list">
						{inProgress.map((r) => (
							<Link className="mm-ws-row" key={`${r.moduleSlug}-${r.lesson}`} to={'/belajar/' + r.moduleSlug + '/' + r.lesson}>
								<FileText size={20} aria-hidden="true" style={{ color: 'var(--accent)', flexShrink: 0 }} />
								<div style={{ flex: 1, minWidth: 0 }}>
									<strong>{r.title}{r.isFinal ? ' (Tugas Akhir)' : ''}</strong>
									<small>{r.moduleTitle}</small>
								</div>
								<span className={`mm-lesson-status ${statusCls[r.status]}`}>{statusLabel[r.status]}</span>
								<ArrowRight size={16} aria-hidden="true" style={{ color: 'var(--text-muted)' }} />
							</Link>
						))}
					</div>
				</div>
			)}

			{approved.length > 0 && (
				<div className="mm-panel">
					<h2>Selesai Disetujui</h2>
					<div className="mm-ws-list">
						{approved.map((r) => (
							<Link className="mm-ws-row" key={`${r.moduleSlug}-${r.lesson}`} to={'/belajar/' + r.moduleSlug + '/' + r.lesson}>
								<FileText size={20} aria-hidden="true" style={{ color: 'var(--success)', flexShrink: 0 }} />
								<div style={{ flex: 1, minWidth: 0 }}>
									<strong>{r.title}{r.isFinal ? ' (Tugas Akhir)' : ''}</strong>
									<small>{r.moduleTitle}</small>
								</div>
								<span className="mm-lesson-status s-approved">Disetujui</span>
								<ArrowRight size={16} aria-hidden="true" style={{ color: 'var(--text-muted)' }} />
							</Link>
						))}
					</div>
				</div>
			)}

			{notStarted.length > 0 && (
				<div className="mm-panel">
					<h2>Belum Dimulai</h2>
					<div className="mm-ws-list">
						{notStarted.slice(0, 12).map((r) => (
							<Link className="mm-ws-row" key={`${r.moduleSlug}-${r.lesson}`} to={'/belajar/' + r.moduleSlug + '/' + r.lesson}>
								<FileText size={20} aria-hidden="true" style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
								<div style={{ flex: 1, minWidth: 0 }}>
									<strong>{r.title}{r.isFinal ? ' (Tugas Akhir)' : ''}</strong>
									<small>{r.moduleTitle}</small>
								</div>
								<span className="mm-lesson-status s-idle">Belum</span>
								<ArrowRight size={16} aria-hidden="true" style={{ color: 'var(--text-muted)' }} />
							</Link>
						))}
					</div>
					{notStarted.length > 12 && <p style={{ marginTop: 12 }}><Link className="mm-textlink" to="/belajar">Lihat semua materi →</Link></p>}
				</div>
			)}

			{rows.length === 0 && (
				<div className="mm-state">
					<div className="mm-state-icon"><AlertCircle size={24} aria-hidden="true" /></div>
					<h3>Belum ada lembar kerja</h3>
					<p>Mulai belajar untuk menyimpan lembar kerja pertama Anda.</p>
					<Link className="mm-btn" to="/belajar">Mulai belajar</Link>
				</div>
			)}
		</>
	);
}
