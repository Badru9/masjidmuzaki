import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { Alert } from '@/components/arc/alert/alert';
import { Badge } from '@/components/arc/badge/badge';
import { Progress } from '@/components/arc/progress/progress';
import { Page, PageHead } from '@/components/page';
import { modules, moduleCompleted, approvedFinalTaskCount, totalFinalTasks, programCompleted, type SubmissionLike } from '@/data/modules';
import { useAuth } from '@/hooks/use-auth';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';

export function ModuleList() {
	const { isAuthed, user } = useAuth();
	const [subs, setSubs] = useState<RecordModel[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!isAuthed || !user) {
			setLoading(false);
			return;
		}
		pb.collection('lesson_submissions')
			.getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) })
			.then(setSubs)
			.catch(() => {})
			.finally(() => setLoading(false));
	}, [isAuthed, user]);

	const doneCount = approvedFinalTaskCount(subs as SubmissionLike[]);
	const overallPct = Math.round((doneCount / totalFinalTasks) * 100);
	const allDone = programCompleted(subs as SubmissionLike[]);

	return (
		<Page>
			<PageHead title="Materi belajar">
				Enam modul praktik untuk membangun usaha. Setiap pelajaran berisi langkah praktik dan lembar kerja. Simpan lembar kerja untuk lanjut. Setiap modul diakhiri satu tugas akhir yang diperiksa admin.
			</PageHead>
			{isAuthed ? (
				<div className="ax-card">
					<Progress label={`Modul selesai: ${doneCount} dari ${totalFinalTasks}`} value={overallPct} showValue />
					<Link className="ax-text-link" to="/member">Buka area peserta</Link>
				</div>
			) : (
				<Alert tone="info" title="Masuk untuk menyimpan progres">Progres dan bukti praktik tersimpan di area peserta.</Alert>
			)}
			<ul className="ax-grid">
				{modules.map((m, i) => {
					const done = isAuthed ? moduleCompleted(subs as SubmissionLike[], m.slug) : false;
					return (
						<li key={m.slug}>
							<Link className="ax-card" to={'/belajar/' + m.slug}>
								<div className="ax-row">
									<span className="ax-muted">Modul {i + 1}, {m.duration}</span>
									{isAuthed && <Badge tone={done ? 'success' : 'neutral'}>{done ? 'Selesai' : 'Belum'}</Badge>}
								</div>
								<h2 className="ax-card-title">{m.title}</h2>
								<p className="ax-muted">{m.output}</p>
								<span className="ax-muted">{m.lessons.length} pelajaran dan 1 tugas akhir</span>
							</Link>
						</li>
					);
				})}
			</ul>
			{!loading && isAuthed && allDone && (
				<Alert tone="success" title="Program praktik selesai">Semua tugas akhir modul sudah disetujui admin.</Alert>
			)}
		</Page>
	);
}
