import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { AlertCircle, LifeBuoy } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { useAuth } from '@/hooks/use-auth';
import {
	ticketCategoryLabel, TICKET_STATUS_LABEL, TICKET_STATUS_TONE,
} from '@/data/support';

export function MyTickets() {
	const { user } = useAuth();
	const [tickets, setTickets] = useState<RecordModel[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	useEffect(() => {
		if (!user) return;
		pb.collection('support_tickets').getFullList({
			filter: pb.filter('owner = {:id}', { id: user.id }),
			sort: '-created',
		})
			.then(setTickets)
			.catch(() => setError('Tiket belum dapat dimuat.'))
			.finally(() => setLoading(false));
	}, [user]);

	return (
		<>
			<h1>Tiket Bantuan</h1>
			<p>Pantau status tiket bantuan dan kemitraan Anda. Kirim tiket baru dari halaman <Link to="/hubungi" className="ax-text-link">Hubungi Tim Masjid Muzaki</Link>.</p>

			{error && (
				<div className="mm-notice error" role="status">
					<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>{error}</span></div>
				</div>
			)}

			{loading ? (
				<p>Memuat tiket…</p>
			) : tickets.length === 0 ? (
				<div className="mm-state">
					<div className="mm-state-icon"><LifeBuoy size={24} aria-hidden="true" /></div>
					<h3>Belum ada tiket</h3>
					<p>Anda belum mengirim tiket bantuan apa pun.</p>
					<Link className="mm-btn" to="/hubungi">Kirim pesan →</Link>
				</div>
			) : (
				<div className="mm-lesson-list">
					{tickets.map((t) => (
						<div className="mm-panel" key={t.id} style={{ padding: '18px 20px' }}>
							<div className="flex items-start justify-between gap-3 flex-wrap">
								<div>
									<strong style={{ display: 'block', fontSize: 15, color: 'var(--foreground)', fontFamily: 'var(--font-body)' }}>{t.subject}</strong>
									<small style={{ color: 'var(--text-secondary)' }}>{ticketCategoryLabel(t.category)} · {new Date(t.created).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</small>
								</div>
								<span className={TICKET_STATUS_TONE[t.status] || 'ax-tone'}>
									{TICKET_STATUS_LABEL[t.status] || t.status}
								</span>
							</div>
							<p style={{ fontSize: 13, marginTop: 8, color: 'var(--text-secondary)' }}>{t.message}</p>
							{t.admin_note && <p className="mm-notice info" style={{ fontSize: 12, marginTop: 10 }}>Catatan admin: {t.admin_note}</p>}
						</div>
					))}
				</div>
			)}
		</>
	);
}
