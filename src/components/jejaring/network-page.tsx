import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { CalendarDays, MapPin, Store, User, Users } from 'lucide-react';
import { Alert } from '@/components/arc/alert/alert';
import { Badge } from '@/components/arc/badge/badge';
import { Button } from '@/components/arc/button/button';
import { EmptyState } from '@/components/arc/empty-state/empty-state';
import { Skeleton } from '@/components/arc/skeleton/skeleton';
import { Page, PageHead } from '@/components/page';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';

export function NetworkPage() {
	const [rows, setRows] = useState<RecordModel[]>([]);
	const [loading, setLoading] = useState(true);
	const [failed, setFailed] = useState(false);

	function load() {
		setLoading(true);
		setFailed(false);
		pb.collection('mosque_network').getFullList({
			filter: "verification_status = 'verified'",
			sort: 'city,mosque_name',
		})
			.then(setRows)
			.catch(() => setFailed(true))
			.finally(() => setLoading(false));
	}

	useEffect(() => { load(); }, []);

	const icon = { size: 18, strokeWidth: 1.75, 'aria-hidden': true } as const;

	return (
		<Page>
			<PageHead title="Jejaring masjid">Hanya masjid mitra yang sudah diverifikasi tim Masjid Muzaki yang tampil di sini.</PageHead>

			{loading && <Skeleton label="Memuat jejaring" lines={4} />}
			{failed && (
				<>
					<Alert tone="danger" title="Jejaring gagal dimuat">Periksa koneksi, lalu coba lagi.</Alert>
					<div><Button variant="secondary" onClick={load}>Muat ulang</Button></div>
				</>
			)}
			{!loading && !failed && rows.length === 0 && (
				<EmptyState
					title="Belum ada masjid mitra terverifikasi"
					description="Daftar muncul di sini setelah verifikasi tim selesai."
					action={<Link className="ax-link-button" to="/hubungi">Hubungi tim kemitraan</Link>}
				/>
			)}

			<ul className="ax-grid">
				{rows.map((m) => (
					<li key={m.id}>
						<article className="ax-card">
							<div className="ax-row">
								<span className="ax-muted">{m.city || 'Kota atau kabupaten'}</span>
								<Badge tone="success">Terverifikasi</Badge>
							</div>
							<h2 className="ax-card-title">{m.mosque_name}</h2>
							<ul className="ax-facts">
								{m.address && <li><MapPin {...icon} />{m.address}</li>}
								{m.coordinator_name && <li><User {...icon} />Koordinator: {m.coordinator_name}</li>}
								{m.participant_count != null && <li><Users {...icon} />{m.participant_count} peserta</li>}
								{m.business_count != null && <li><Store {...icon} />{m.business_count} usaha jamaah</li>}
								{m.active_batch && <li><CalendarDays {...icon} />Batch aktif: {m.active_batch}</li>}
								{m.upcoming_events && <li><CalendarDays {...icon} />Event mendatang: {m.upcoming_events}</li>}
							</ul>
							{m.maps_url && <a className="ax-text-link" href={m.maps_url} target="_blank" rel="noreferrer">Buka Google Maps</a>}
						</article>
					</li>
				))}
			</ul>
		</Page>
	);
}
