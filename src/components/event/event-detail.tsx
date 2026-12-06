import { confirmAction } from '@/components/ask';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { CalendarDays, Clock, MapPin, Share2, Users } from 'lucide-react';
import { Alert } from '@/components/arc/alert/alert';
import { Badge } from '@/components/arc/badge/badge';
import { Button } from '@/components/arc/button/button';
import { EmptyState } from '@/components/arc/empty-state/empty-state';
import { Skeleton } from '@/components/arc/skeleton/skeleton';
import { BackLink, Page, PageHead } from '@/components/page';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { useAuth } from '@/hooks/use-auth';
import {
	EVENT_STATUS_LABEL, REG_STATUS_LABEL, EVIDENCE_STATUS_LABEL, PRICING_LABEL,
	TARGET_LEVEL_LABEL, categoryLabel,
} from '@/data/events';

function fmtDate(d: string, withTime = true) {
	if (!d) return '-';
	const opts: Intl.DateTimeFormatOptions = withTime
		? { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }
		: { dateStyle: 'medium', timeZone: 'Asia/Jakarta' };
	return new Date(d).toLocaleString('id-ID', opts) + (withTime ? ' WIB' : '');
}

function photoUrl(rec: RecordModel) {
	if (!rec.photo) return '';
	try { return pb.files.getURL(rec, rec.photo); } catch { return ''; }
}

export function EventDetail({ slug }: { slug: string }) {
	const { user, isLoading } = useAuth();
	const [event, setEvent] = useState<RecordModel | null>(null);
	const [reg, setReg] = useState<RecordModel | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [busy, setBusy] = useState(false);
	const [fileToken, setFileToken] = useState('');
	const [msg, setMsg] = useState('');

	useEffect(() => {
		pb.collection('events').getFirstListItem(pb.filter('slug = {:s}', { s: slug }))
			.then(setEvent)
			.catch(() => setError('Event tidak ditemukan.'))
			.finally(() => setLoading(false));
		pb.files.getToken().then(setFileToken).catch(() => {});
	}, [slug]);

	useEffect(() => {
		if (!user || !event) return;
		pb.collection('event_registrations').getFirstListItem(
			pb.filter('owner = {:id} && event = {:eid}', { id: user.id, eid: event.id })
		).then(setReg).catch(() => {});
	}, [user, event]);

	async function register() {
		if (!user || !event) return;
		setBusy(true); setMsg('');
		try {
			const r = await pb.collection('event_registrations').create({ owner: user.id, event: event.id });
			setReg(r);
			setMsg('Pendaftaran terkirim. Anda akan dikonfirmasi oleh penyelenggara.');
		} catch { setMsg('Pendaftaran gagal. Coba lagi.'); }
		finally { setBusy(false); }
	}

	async function cancel() {
		if (!reg) return;
		if (!await confirmAction('Batalkan pendaftaran event ini?', 'Batalkan pendaftaran', true)) return;
		setBusy(true);
		try {
			const r = await pb.collection('event_registrations').update(reg.id, { status: 'cancelled' });
			setReg(r); setMsg('Pendaftaran dibatalkan.');
		} catch { setMsg('Gagal membatalkan.'); }
		finally { setBusy(false); }
	}

	async function uploadEvidence(file: File) {
		if (!reg) return;
		setBusy(true); setMsg('');
		try {
			const fd = new FormData();
			fd.append('evidence', file);
			const r = await pb.collection('event_registrations').update(reg.id, fd);
			setReg(r); setMsg('Bukti praktik diunggah. Menunggu verifikasi admin.');
		} catch { setMsg('Gagal mengunggah bukti.'); }
		finally { setBusy(false); }
	}

	function shareWa() {
		if (!event) return;
		const text = encodeURIComponent(`Assalamu'alaikum, saya mengundang Anda mengikuti event "${event.name}", ${fmtDate(event.start_at)}. Detail: ${window.location.href}`);
		window.open(`https://wa.me/?text=${text}`, '_blank');
	}

	if (loading) return <Page><Skeleton label="Memuat event" lines={6} /></Page>;
	if (error || !event) {
		return (
			<Page>
				<EmptyState title={error || 'Event tidak ditemukan'} description="Event mungkin sudah dihapus atau alamatnya salah." action={<Link className="ax-link-button" to="/event">Lihat semua event</Link>} />
			</Page>
		);
	}

	const cap = event.capacity || 0;
	const regCount = event.registered_count || 0;
	const sisa = cap > 0 ? Math.max(0, cap - regCount) : 0;
	const isFull = cap > 0 && sisa === 0;
	const isMine = !!reg && reg.status !== 'cancelled';
	const canCheckin = reg?.status === 'confirmed' || reg?.status === 'checked_in';
	const photo = photoUrl(event);
	const icon = { size: 18, strokeWidth: 1.75, 'aria-hidden': true } as const;

	return (
		<Page>
			<BackLink to="/event">Semua event</BackLink>
			<div className="ax-tags">
				<Badge>{categoryLabel(event.category || '')}</Badge>
				<Badge>{EVENT_STATUS_LABEL[event.status || 'draft']}</Badge>
				<Badge>{TARGET_LEVEL_LABEL[event.target_level || 'all']}</Badge>
				<Badge>{PRICING_LABEL[event.pricing_type || 'free']}</Badge>
			</div>
			<PageHead title={event.name}>{event.description}</PageHead>
			{photo && <div className="ax-card"><img className="ax-cover" src={photo} alt="" /></div>}
			<ul className="ax-facts">
				<li><CalendarDays {...icon} />{fmtDate(event.start_at)}</li>
				{event.end_at && <li><Clock {...icon} />Selesai {fmtDate(event.end_at)}</li>}
				<li><MapPin {...icon} />{event.is_online ? 'Online' : (event.location || '-')}</li>
				{cap > 0 && <li><Users {...icon} />{regCount} dari {cap} terdaftar, {sisa} tersisa</li>}
			</ul>
			{event.announcement && <Alert tone="info" title="Pengumuman">{event.announcement}</Alert>}

			<div className="ax-two even">
				<div className="ax-form">
					<ul className="ax-list">
						<li><h2 className="ax-card-title">Target peserta</h2><p className="ax-muted">{event.target_participants || 'Seluruh peserta program yang sesuai level.'}</p></li>
						<li><h2 className="ax-card-title">Hasil yang dibawa pulang</h2><p className="ax-muted" style={{ whiteSpace: 'pre-wrap' }}>{event.takeaways || 'Praktik langsung dan bukti penerapan.'}</p></li>
						{event.mentor_name && <li><h2 className="ax-card-title">Mentor atau narasumber</h2><p className="ax-muted">{event.mentor_name}</p></li>}
						{event.organizer && <li><h2 className="ax-card-title">Penyelenggara atau mitra</h2><p className="ax-muted">{event.organizer}</p></li>}
					</ul>
				</div>

				<section className="ax-card" aria-labelledby="reg-title">
					<h2 id="reg-title">Pendaftaran</h2>
					{msg && <Alert tone="info" title={msg} />}
					{!user && !isLoading ? (
						<>
							<p>Masuk sebagai peserta untuk mendaftar.</p>
							<Link className="ax-link-button primary" to="/login">Masuk</Link>
						</>
					) : !isMine ? (
						<>
							{isFull
								? <Alert tone="warning" title="Kuota penuh">Anda akan masuk daftar tunggu.</Alert>
								: <p>Kapasitas tersisa: <strong>{cap > 0 ? sisa : 'tidak terbatas'}</strong></p>}
							<div className="ax-primary"><Button onClick={register} loading={busy}>{isFull ? 'Masuk daftar tunggu' : 'Daftar event'}</Button></div>
						</>
					) : (
						<>
							<p className="ax-tags">Status pendaftaran <Badge tone="success">{REG_STATUS_LABEL[reg!.status] || reg!.status}</Badge></p>
							{reg!.status === 'waitlist' && <Alert tone="warning" title="Anda di daftar tunggu">Kami akan menghubungi Anda bila ada kursi tersedia.</Alert>}
							<Button variant="secondary" onClick={cancel} disabled={busy}>Batalkan pendaftaran</Button>
						</>
					)}

					{isMine && (
						<div className="ax-form">
							<h3>Bukti praktik</h3>
							<p className="ax-muted">Unggah bukti penerapan setelah mengikuti event. Bukti diverifikasi admin. Kehadiran saja tidak menambah progres level.</p>
							<p className="ax-tags">Status bukti <Badge>{EVIDENCE_STATUS_LABEL[reg!.evidence_status || 'not_submitted']}</Badge></p>
							{reg!.evidence && fileToken && (Array.isArray(reg!.evidence) ? reg!.evidence : [reg!.evidence]).map((f: string) => (
								<a key={f} className="ax-text-link" href={pb.files.getURL(reg!, f, { token: fileToken })} target="_blank" rel="noreferrer">{f}</a>
							))}
							{reg!.evidence_note && <p className="ax-muted">Catatan: {reg!.evidence_note}</p>}
							{reg!.evidence_status !== 'approved' && (
								<label className="ax-form">
									<span>Unggah bukti (gambar atau PDF)</span>
									<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" disabled={busy} onChange={(e) => e.target.files?.[0] && uploadEvidence(e.target.files[0])} />
								</label>
							)}
							{!canCheckin && reg!.status === 'registered' && <p className="ax-muted">Check-in dibuka setelah penyelenggara mengonfirmasi pendaftaran Anda.</p>}
						</div>
					)}

					<Button variant="secondary" onClick={shareWa}><Share2 aria-hidden="true" size={16} strokeWidth={1.75} /> Bagikan ke WhatsApp</Button>
					{event.maps_url && <a className="ax-text-link" href={event.maps_url} target="_blank" rel="noreferrer">Buka Google Maps</a>}
				</section>
			</div>
		</Page>
	);
}
