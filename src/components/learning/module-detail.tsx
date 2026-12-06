import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { Lock, Star } from 'lucide-react';
import { Badge } from '@/components/arc/badge/badge';
import { EmptyState } from '@/components/arc/empty-state/empty-state';
import { Progress } from '@/components/arc/progress/progress';
import { BackLink, Page, PageHead } from '@/components/page';
import { modules, finalTasks, FINAL_TASK_LESSON, isUnlocked, moduleCompleted, type SubmissionLike } from '@/data/modules';
import { useAuth } from '@/hooks/use-auth';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';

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

export function ModuleDetail({ moduleSlug }: { moduleSlug: string }) {
	const { isAuthed, user } = useAuth();
	const m = modules.find((x) => x.slug === moduleSlug);
	const [subs, setSubs] = useState<RecordModel[]>([]);

	useEffect(() => {
		if (!isAuthed || !user) return;
		pb.collection('lesson_submissions')
			.getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) })
			.then(setSubs)
			.catch(() => {});
	}, [isAuthed, user]);

	if (!m) {
		return (
			<Page>
				<EmptyState title="Modul tidak ditemukan" description="Alamatnya mungkin salah." action={<Link className="ax-link-button" to="/belajar">Lihat materi belajar</Link>} />
			</Page>
		);
	}

	const ft = finalTasks[m.slug];
	const statusOf = (lessonSlug: string) =>
		subs.find((s) => s.module === m.slug && s.lesson === lessonSlug)?.status ?? 'not_started';
	const done = moduleCompleted(subs as SubmissionLike[], m.slug);
	const savedCount = m.lessons.filter((l) => statusOf(l.slug) !== 'not_started').length;
	const allLessonsSaved = savedCount === m.lessons.length;
	const finalStatus = statusOf(FINAL_TASK_LESSON);

	return (
		<Page size="narrow">
			<BackLink to="/belajar">Seluruh materi</BackLink>
			<PageHead title={m.title}>{m.goal}</PageHead>
			<p className="ax-muted">Modul praktik, {m.duration}</p>
			{isAuthed && (
				<div className="ax-card">
					<Progress
						label={done ? 'Modul selesai, tugas akhir disetujui admin' : `Pelajaran tersimpan: ${savedCount} dari ${m.lessons.length}. Tugas akhir: ${statusLabel[finalStatus]?.toLowerCase()}`}
						value={done ? 100 : Math.round((savedCount / m.lessons.length) * 100)}
						showValue
					/>
				</div>
			)}
			<ol className="ax-list">
				{m.lessons.map((l, i) => {
					const status = statusOf(l.slug);
					const unlocked = !isAuthed || isUnlocked(subs as SubmissionLike[], m.slug, l.slug);
					return (
						<li key={l.slug} className="ax-plain">
							<Link className="ax-rows-link" to={'/belajar/' + m.slug + '/' + l.slug}>
								<span className="ax-num">{i + 1}</span>
								<span><strong>{l.title}</strong><small>{l.duration}. {l.summary}</small></span>
								{!unlocked && <Lock aria-label="Terkunci" size={16} strokeWidth={1.75} />}
								{isAuthed && <Badge tone={statusTone[status]}>{statusLabel[status]}</Badge>}
							</Link>
						</li>
					);
				})}
			</ol>

			<section className="ax-form" aria-labelledby="final-title">
				<h2 id="final-title">Tugas akhir modul</h2>
				<Link className="ax-card" to={'/belajar/' + m.slug + '/' + FINAL_TASK_LESSON}>
					<div className="ax-row">
						<Star aria-hidden="true" size={20} strokeWidth={1.75} />
						{isAuthed && !allLessonsSaved && <Lock aria-label="Terkunci" size={16} strokeWidth={1.75} />}
						{isAuthed && <Badge tone={statusTone[finalStatus]}>{statusLabel[finalStatus]}</Badge>}
					</div>
					<h3 className="ax-card-title">{ft.title}</h3>
					<p className="ax-muted">{ft.summary}</p>
				</Link>
			</section>
		</Page>
	);
}
