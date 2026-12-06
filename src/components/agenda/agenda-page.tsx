import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { ArrowRight, CalendarDays, Clock, AlertCircle } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { useAuth } from '@/hooks/use-auth';
import { modules, nextStep, type SubmissionLike } from '@/data/modules';
import { levelRequirements, profileCompleteness } from '@/lib/level';

export function AgendaPage() {
	const { user, isLoading } = useAuth();
	const [business, setBusiness] = useState<RecordModel | null>(null);
	const [products, setProducts] = useState<RecordModel[]>([]);
	const [subs, setSubs] = useState<RecordModel[]>([]);
	const [progress, setProgress] = useState<RecordModel | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!user) return;
		Promise.all([
			pb.collection('businesses').getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) }),
			pb.collection('catalog').getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) }),
			pb.collection('lesson_submissions').getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) }),
			pb.collection('level_progress').getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) }),
		])
			.then(([b, p, s, lp]) => {
				setBusiness(b[0] ?? null);
				setProducts(p);
				setSubs(s);
				setProgress(lp[0] ?? null);
			})
			.catch(() => {})
			.finally(() => setLoading(false));
	}, [user]);

	if (isLoading || loading) {
		return <main className="mm-main mm-learn"><div className="mm-skeleton mm-skel-block" /></main>;
	}

	if (!user) {
		return (
			<main className="mm-main mm-learn">
				<div className="mm-notice warn"><span>Masuk untuk melihat agenda Anda.</span></div>
				<Link className="mm-btn" to="/login">Masuk</Link>
			</main>
		);
	}

	const currentLevel = progress?.current_level ?? 1;
	const step = nextStep(subs as SubmissionLike[]);
	const profile = profileCompleteness(user, business);
	const reqs = currentLevel === 1 ? levelRequirements(user, business, products, null) : [];
	const pendingReqs = reqs.filter((r) => !r.ok);

	return (
		<main className="mm-main mm-learn">
			<h1>Agenda</h1>
			<p>Langkah berikutnya untuk memajukan usaha dan perjalanan level Anda.</p>

			<div className="mm-panel">
				<h2><CalendarDays size={18} aria-hidden="true" style={{ display: 'inline', marginRight: 8 }} />Prioritas</h2>
				{step ? (
					<Link className="mm-lesson-row" to={'/belajar/' + step.moduleSlug + '/' + step.lesson}>
						<span className="mm-lesson-num"><ArrowRight size={16} aria-hidden="true" /></span>
						<div className="mm-lesson-body">
							<strong>Lanjutkan belajar</strong>
							<small>{step.moduleTitle}, {step.title}</small>
						</div>
						<span className="mm-lesson-status s-progress">Belajar</span>
					</Link>
				) : (
					<div className="mm-notice success"><span>Semua pelajaran tersimpan. Lanjutkan ke tugas akhir modul.</span></div>
				)}
			</div>

			{currentLevel === 1 && pendingReqs.length > 0 && (
				<div className="mm-panel">
					<h2><Clock size={18} aria-hidden="true" style={{ display: 'inline', marginRight: 8 }} />Syarat Level 1 belum terpenuhi</h2>
					<ul className="mm-req-list">
						{pendingReqs.map((r) => (
							<li key={r.id} className="todo">
								<span className="mm-req-icon"><AlertCircle size={16} aria-hidden="true" /></span>
								<div className="mm-req-body">
									<strong>{r.label}</strong>
									<span className="mm-req-help">{r.action}</span>
								</div>
							</li>
						))}
					</ul>
					<Link className="mm-btn" to="/level" style={{ marginTop: 14 }}>Buka Naik Level <ArrowRight size={15} aria-hidden="true" /></Link>
				</div>
			)}

			{profile.pct < 80 && (
				<div className="mm-panel">
					<h2>Kelengkapan Profil</h2>
					<p>Profil {profile.pct}%. Lengkapi hingga 80% & verifikasi email untuk membuka Level 1.</p>
					<div className="mm-bar"><span style={{ width: `${profile.pct}%` }} /></div>
					<Link className="mm-textlink" to="/member/pengaturan" style={{ marginTop: 12 }}>Lengkapi profil <ArrowRight size={14} aria-hidden="true" /></Link>
				</div>
			)}

			<div className="mm-panel">
				<h2>Modul Praktik</h2>
				<div className="mm-lesson-list">
					{modules.map((m) => (
						<Link className="mm-lesson-row" to={'/belajar/' + m.slug} key={m.slug}>
							<span className="mm-lesson-num">{m.duration}</span>
							<div className="mm-lesson-body"><strong>{m.title}</strong><small>{m.output}</small></div>
							<span className="mm-lesson-status s-idle">Buka</span>
						</Link>
					))}
				</div>
			</div>
		</main>
	);
}
