import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { Alert } from '@/components/arc/alert/alert';
import { Badge } from '@/components/arc/badge/badge';
import { Button } from '@/components/arc/button/button';
import { EmptyState } from '@/components/arc/empty-state/empty-state';
import { Skeleton } from '@/components/arc/skeleton/skeleton';
import { Textarea } from '@/components/arc/textarea/textarea';
import { BackLink, Page, PageHead } from '@/components/page';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { useAuth } from '@/hooks/use-auth';
import {
	getService, SERVICE_STATUS_LABEL, REQUEST_STATUS_LABEL, type ServiceDef,
} from '@/data/services';

function ApplyForm({ service, onSubmitted }: { service: ServiceDef; onSubmitted: () => void }) {
	const { user } = useAuth();
	const [problem, setProblem] = useState('');
	const [note, setNote] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');

	const canApply = service.status === 'active' || service.status === 'interest';
	const buttonLabel = service.status === 'interest' ? 'Daftar Minat' : 'Ajukan Layanan';

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		if (!user) return;
		setBusy(true);
		setError('');
		try {
			await pb.collection('service_requests').create({
				owner: user.id,
				service: service.id,
				service_name: service.name,
				target_level: service.targetLevel,
				problem,
				participant_note: note,
			});
			setProblem('');
			setNote('');
			onSubmitted();
		} catch {
			setError('Pengajuan belum dapat dikirim. Silakan coba lagi.');
		} finally {
			setBusy(false);
		}
	}

	if (!canApply) {
		return <Alert tone="warning" title={`Layanan berstatus ${SERVICE_STATUS_LABEL[service.status].toLowerCase()}`}>Pengajuan belum dibuka. Silakan kembali nanti.</Alert>;
	}

	return (
		<form onSubmit={submit} className="ax-card">
			<h2>{buttonLabel}</h2>
			<p className="ax-muted">Isi kondisi usaha Anda. Tim akan memeriksa dan menjadwalkan bantuan.</p>
			<Textarea label="Masalah yang ingin diselesaikan" required rows={4} value={problem} onChange={(e) => setProblem(e.target.value)} placeholder="Jelaskan kondisi usaha Anda saat ini" />
			<Textarea label="Catatan tambahan (opsional)" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ketersediaan waktu atau preferensi jadwal" />
			{error && <Alert tone="danger" title="Pengajuan belum terkirim">{error}</Alert>}
			<div className="ax-primary"><Button type="submit" loading={busy}>{busy ? 'Mengirim' : buttonLabel}</Button></div>
		</form>
	);
}

function MyRequestsForService({ service }: { service: ServiceDef }) {
	const { user, isLoading } = useAuth();
	const [requests, setRequests] = useState<RecordModel[]>([]);
	const [loading, setLoading] = useState(true);

	async function load() {
		if (!user) return;
		try {
			const list = await pb.collection('service_requests').getFullList({
				filter: pb.filter('owner = {:id} && service = {:sid}', { id: user.id, sid: service.id }),
				sort: '-created',
			});
			setRequests(list);
		} catch { /* ignore */ }
		setLoading(false);
	}

	useEffect(() => {
		if (!user) return;
		setLoading(true);
		void load();
	}, [user]);

	if (isLoading || !user) return null;

	return (
		<section className="ax-card" aria-label="Pengajuan saya">
			<h2>Pengajuan saya</h2>
			{loading ? (
				<Skeleton label="Memuat pengajuan" lines={2} />
			) : requests.length === 0 ? (
				<p className="ax-muted">Belum ada pengajuan untuk layanan ini.</p>
			) : (
				<ul className="ax-list">
					{requests.map((r) => (
						<li key={r.id}>
							<div className="ax-row">
								<Badge>{REQUEST_STATUS_LABEL[r.status] || r.status}</Badge>
								<span className="ax-muted">{new Date(r.created).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
							</div>
							{r.admin_note && <span className="ax-muted">Catatan admin: {r.admin_note}</span>}
						</li>
					))}
				</ul>
			)}
		</section>
	);
}

export function ServiceDetail({ serviceId }: { serviceId: string }) {
	const { user, isLoading } = useAuth();
	const service = getService(serviceId);
	const [tick, setTick] = useState(0);

	if (!service) {
		return (
			<Page>
				<EmptyState title="Layanan tidak ditemukan" description="Alamatnya mungkin salah." action={<Link className="ax-link-button" to="/layanan">Lihat semua layanan</Link>} />
			</Page>
		);
	}

	const icon = { size: 18, strokeWidth: 1.75, 'aria-hidden': true } as const;

	return (
		<Page>
			<BackLink to="/layanan">Semua layanan</BackLink>
			<div className="ax-tags">
				<Badge>{service.category}</Badge>
				<Badge>{SERVICE_STATUS_LABEL[service.status]}</Badge>
			</div>
			<PageHead title={service.name}>{service.problem}</PageHead>

			<dl className="ax-list">
				{[
					['Level yang dituju', service.targetLevel, ''],
					['Estimasi proses', service.estimate, ''],
					['Biaya', service.pricing, ''],
					['Pelaksana', service.executor === 'internal' ? 'Internal program' : 'Mitra', service.executorNote],
				].map(([label, value, hint]) => (
					<div key={label} className="ax-detail">
						<dt className="ax-muted">{label}</dt>
						<dd>{value}{hint && <span className="ax-muted">{hint}</span>}</dd>
					</div>
				))}
			</dl>

			<div className="ax-two even">
				<section className="ax-form">
					<h2>Cakupan bantuan</h2>
					<ul className="ax-facts">{service.scope.map((item) => <li key={item}><CheckCircle2 {...icon} />{item}</li>)}</ul>
				</section>
				<section className="ax-form">
					<h2>Syarat peserta</h2>
					<ul className="ax-facts">{service.requirements.map((item) => <li key={item}><ShieldCheck {...icon} />{item}</li>)}</ul>
				</section>
			</div>

			{service.id === 'kemitraan-permodalan-syariah' && (
				<Alert tone="info" title="Hanya pemeriksaan kesiapan dan rujukan">
					Tidak ada penghimpunan dana, investasi, janji imbal hasil, atau transaksi modal dalam program ini.
				</Alert>
			)}

			{isLoading ? (
				<Skeleton label="Memuat" lines={3} />
			) : user ? (
				<div className="ax-two even">
					<ApplyForm service={service} onSubmitted={() => setTick((t) => t + 1)} />
					<MyRequestsForService key={tick} service={service} />
				</div>
			) : (
				<p><Link className="ax-text-link" to="/login">Masuk</Link> sebagai peserta untuk mengajukan layanan ini.</p>
			)}
		</Page>
	);
}
