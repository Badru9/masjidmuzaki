import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { CalendarDays, MapPin } from 'lucide-react';
import { Alert } from '@/components/arc/alert/alert';
import { Badge } from '@/components/arc/badge/badge';
import { EmptyState } from '@/components/arc/empty-state/empty-state';
import { SearchField } from '@/components/arc/search-field/search-field';
import SegmentedControl from '@/components/arc/segmented-control/segmented-control';
import { Select } from '@/components/arc/select/select';
import { Skeleton } from '@/components/arc/skeleton/skeleton';
import { Page, PageHead } from '@/components/page';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { useAuth } from '@/hooks/use-auth';
import {
	EVENT_CATEGORIES, EVENT_STATUS_LABEL, PRICING_LABEL, TARGET_LEVEL_LABEL,
	categoryShort,
} from '@/data/events';

type Tab = 'all' | 'upcoming' | 'mine' | 'completed';

function fmtDate(d: string) {
	if (!d) return '-';
	return new Date(d).toLocaleString('id-ID', {
		dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta',
	}) + ' WIB';
}

function photoUrl(rec: RecordModel) {
	if (!rec.photo) return '';
	try { return pb.files.getURL(rec, rec.photo); } catch { return ''; }
}

export function EventsList() {
	const { user, isLoading } = useAuth();
	const [events, setEvents] = useState<RecordModel[]>([]);
	const [regs, setRegs] = useState<RecordModel[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [tab, setTab] = useState<Tab>('all');
	const [q, setQ] = useState('');
	const [fCat, setFCat] = useState('all');
	const [fLevel, setFLevel] = useState('all');
	const [fLoc, setFLoc] = useState('all');
	const [fPrice, setFPrice] = useState('all');
	const [fMode, setFMode] = useState('all');

	useEffect(() => {
		pb.collection('events').getFullList({ sort: 'start_at' })
			.then(setEvents)
			.catch(() => setError('Event belum dapat dimuat.'))
			.finally(() => setLoading(false));
	}, []);

	useEffect(() => {
		if (!user) return;
		pb.collection('event_registrations').getFullList({
			filter: pb.filter('owner = {:id}', { id: user.id }), sort: '-created',
		}).then(setRegs).catch(() => {});
	}, [user]);

	const now = Date.now();
	const myEventIds = useMemo(() => new Set(regs.map((r) => r.event)), [regs]);

	const filtered = useMemo(() => {
		return events.filter((e) => {
			if (q && !e.name?.toLowerCase().includes(q.toLowerCase()) &&
				!e.description?.toLowerCase().includes(q.toLowerCase())) return false;
			if (fCat !== 'all' && e.category !== fCat) return false;
			if (fLevel !== 'all' && e.target_level !== fLevel) return false;
			if (fLoc !== 'all') {
				const isOnline = e.is_online;
				if (fLoc === 'online' && !isOnline) return false;
				if (fLoc === 'offline' && isOnline) return false;
			}
			if (fPrice !== 'all' && e.pricing_type !== fPrice) return false;
			if (fMode !== 'all' && e.is_online !== (fMode === 'online')) return false;
			const start = e.start_at ? new Date(e.start_at).getTime() : 0;
			if (tab === 'upcoming' && start < now) return false;
			if (tab === 'completed' && e.status !== 'completed' && start >= now) return false;
			if (tab === 'mine' && !myEventIds.has(e.id)) return false;
			return true;
		});
	}, [events, q, fCat, fLevel, fLoc, fPrice, fMode, tab, now, myEventIds]);

	const toOptions = (all: string, entries: [string, string][]) => [{ value: 'all', label: all }, ...entries.map(([value, label]) => ({ value, label }))];

	return (
		<Page>
			<PageHead title="Event praktik">
				Praktik langsung bersama mentor dan jamaah. Kehadiran dan bukti praktik yang diverifikasi menunjang perjalanan level Anda.
			</PageHead>

			<SegmentedControl
				label="Tampilkan event"
				fullWidth
				value={tab}
				onValueChange={(next) => setTab(next as Tab)}
				options={[{ value: 'all', label: 'Semua' }, { value: 'upcoming', label: 'Mendatang' }, { value: 'mine', label: 'Saya' }, { value: 'completed', label: 'Selesai' }]}
			/>

			<SearchField label="Cari event" placeholder="Nama atau deskripsi" value={q} onValueChange={setQ} />
			<div className="ax-filters">
				<Select label="Kategori" value={fCat} onValueChange={setFCat} options={toOptions('Semua kategori', EVENT_CATEGORIES.map((c) => [c.id, c.short]))} />
				<Select label="Level" value={fLevel} onValueChange={setFLevel} options={toOptions('Semua level', Object.entries(TARGET_LEVEL_LABEL).filter(([k]) => k !== 'all'))} />
				<Select label="Lokasi" value={fLoc} onValueChange={setFLoc} options={toOptions('Semua lokasi', [['online', 'Online'], ['offline', 'Offline']])} />
				<Select label="Harga" value={fPrice} onValueChange={setFPrice} options={toOptions('Semua harga', Object.entries(PRICING_LABEL))} />
			</div>

			{error && <Alert tone="danger" title="Terjadi kendala">{error}</Alert>}

			{loading ? (
				<Skeleton label="Memuat event" lines={5} />
			) : filtered.length === 0 ? (
				<EmptyState title="Belum ada event" description={tab === 'mine' && !isLoading && !user ? 'Masuk untuk melihat event Anda.' : 'Ubah filter, atau kembali lagi nanti.'} />
			) : (
				<ul className="ax-grid">
					{filtered.map((e) => {
						const cap = e.capacity || 0;
						const sisa = cap > 0 ? Math.max(0, cap - (e.registered_count || 0)) : 0;
						const photo = photoUrl(e);
						return (
							<li key={e.id}>
								<Link className="ax-card" to={'/event/' + e.slug}>
									{photo && <img className="ax-cover" src={photo} alt="" loading="lazy" />}
									<span className="ax-muted">{categoryShort(e.category || '')}</span>
									<h2 className="ax-card-title">{e.name}</h2>
									<ul className="ax-facts">
										<li><CalendarDays aria-hidden="true" size={18} strokeWidth={1.75} />{fmtDate(e.start_at)}</li>
										<li><MapPin aria-hidden="true" size={18} strokeWidth={1.75} />{e.is_online ? 'Online' : (e.location || 'Offline')}</li>
									</ul>
									<div className="ax-tags">
										<Badge>{EVENT_STATUS_LABEL[e.status || 'draft'] || e.status}</Badge>
										<Badge>{TARGET_LEVEL_LABEL[e.target_level || 'all']}</Badge>
										<Badge>{PRICING_LABEL[e.pricing_type || 'free']}</Badge>
										{cap > 0 && <Badge>{sisa} kursi tersisa</Badge>}
										{regs.some((r) => r.event === e.id) && <Badge tone="success">Terdaftar</Badge>}
									</div>
								</Link>
							</li>
						);
					})}
				</ul>
			)}
		</Page>
	);
}
