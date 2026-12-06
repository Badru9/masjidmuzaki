import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { Clock, Instagram, LifeBuoy, Mail, MapPin, MessageCircle } from 'lucide-react';
import { Alert } from '@/components/arc/alert/alert';
import { Badge } from '@/components/arc/badge/badge';
import { Button } from '@/components/arc/button/button';
import { Input } from '@/components/arc/input/input';
import { Select } from '@/components/arc/select/select';
import { Textarea } from '@/components/arc/textarea/textarea';
import { Page, PageHead } from '@/components/page';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { useAuth } from '@/hooks/use-auth';
import { TICKET_CATEGORIES, ticketCategoryLabel, TICKET_STATUS_LABEL } from '@/data/support';

export function ContactPage() {
	const { user, isLoading } = useAuth();
	const [settings, setSettings] = useState<RecordModel | null>(null);
	const [myTickets, setMyTickets] = useState<RecordModel[]>([]);
	const [cat, setCat] = useState('pendaftaran-peserta');
	const [subject, setSubject] = useState('');
	const [message, setMessage] = useState('');
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [phone, setPhone] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [done, setDone] = useState(false);

	useEffect(() => {
		pb.collection('contact_settings').getFullList()
			.then((list) => setSettings(list[0] ?? null))
			.catch(() => setSettings(null));
	}, []);

	useEffect(() => {
		if (!user) return;
		pb.collection('support_tickets').getFullList({
			filter: pb.filter('owner = {:id}', { id: user.id }),
			sort: '-created',
		})
			.then(setMyTickets)
			.catch(() => {});
	}, [user]);

	useEffect(() => {
		if (user) {
			setName(user.name || '');
			setEmail(user.email || '');
			setPhone(user.phone || '');
		}
	}, [user]);

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setError('');
		setDone(false);
		try {
			await pb.collection('support_tickets').create({
				owner: user?.id || null,
				category: cat,
				subject,
				message,
				contact_name: name,
				contact_email: email,
				contact_phone: phone,
			});
			setSubject('');
			setMessage('');
			setDone(true);
			if (user) {
				pb.collection('support_tickets').getFullList({
					filter: pb.filter('owner = {:id}', { id: user.id }),
					sort: '-created',
				}).then(setMyTickets).catch(() => {});
			}
		} catch {
			setError('Pesan belum dapat dikirim. Silakan coba lagi.');
		} finally {
			setBusy(false);
		}
	}

	const wa = settings?.whatsapp || '';
	const waNorm = wa.replace(/[^0-9]/g, '').replace(/^0/, '62');

	const unset = 'Belum ditetapkan admin';
	const icon = { size: 18, strokeWidth: 1.75, 'aria-hidden': true } as const;
	const socials = [['Instagram', settings?.instagram], ['TikTok', settings?.tiktok], ['Facebook', settings?.facebook]].filter(([, url]) => url);

	return (
		<Page>
			<PageHead title="Pusat bantuan dan kemitraan">
				Punya pertanyaan, kendala, atau ingin bekerja sama? Kirim pesan lewat formulir ini. Tim kami akan memeriksa setiap tiket.
			</PageHead>

			<div className="ax-two">
				<section aria-labelledby="info-title" className="ax-form">
					<h2 id="info-title">Informasi pengelola</h2>
					<ul className="ax-list">
						<li><strong className="ax-row">Sekretariat<LifeBuoy {...icon} /></strong><span className="ax-muted">{settings?.secretariat_name || unset}</span></li>
						<li>
							<strong className="ax-row">Alamat<MapPin {...icon} /></strong>
							<span className="ax-muted">{settings?.address || unset}</span>
							{settings?.maps_url && <a className="ax-text-link" href={settings.maps_url} target="_blank" rel="noreferrer">Buka Google Maps</a>}
						</li>
						<li>
							<strong className="ax-row">WhatsApp resmi<MessageCircle {...icon} /></strong>
							<span className="ax-muted">{wa || unset}</span>
							{waNorm && <a className="ax-text-link" href={'https://wa.me/' + waNorm} target="_blank" rel="noreferrer">Chat WhatsApp</a>}
						</li>
						<li>
							<strong className="ax-row">Email resmi<Mail {...icon} /></strong>
							<span className="ax-muted">{settings?.email || unset}</span>
							{settings?.email && <a className="ax-text-link" href={'mailto:' + settings.email}>Kirim email</a>}
						</li>
						<li><strong className="ax-row">Jam layanan<Clock {...icon} /></strong><span className="ax-muted">{settings?.service_hours || unset}</span></li>
						{socials.length > 0 && (
							<li>
								<strong className="ax-row">Media sosial<Instagram {...icon} /></strong>
								<span className="ax-tags">{socials.map(([label, url]) => <a key={label} className="ax-text-link" href={url} target="_blank" rel="noreferrer">{label}</a>)}</span>
							</li>
						)}
					</ul>
					{settings?.notes && <p className="ax-muted">{settings.notes}</p>}
				</section>

				<section aria-labelledby="form-title" className="ax-card">
					<h2 id="form-title">Kirim pesan</h2>
					<form className="ax-form" onSubmit={submit}>
						<Select label="Kategori" options={TICKET_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))} value={cat} onValueChange={setCat} />
						<Input label="Subjek" value={subject} onChange={(e) => setSubject(e.target.value)} required maxLength={200} placeholder="Ringkas pesan Anda" />
						<Textarea label="Pesan" value={message} onChange={(e) => setMessage(e.target.value)} required minLength={10} placeholder="Pertanyaan, kendala, atau usulan kerja sama" rows={5} />
						<div className="ax-fields">
							<Input label="Nama" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
							<Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
							<Input label="WhatsApp" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="6281234567890" />
						</div>
						{!isLoading && !user && (
							<p className="ax-muted">Sudah peserta? <Link className="ax-text-link" to="/login">Masuk</Link> agar tiket tersimpan di akun Anda dan bisa dilacak.</p>
						)}
						{done && <Alert tone="success" title="Pesan terkirim">Tim akan memeriksa tiket Anda.</Alert>}
						{error && <Alert tone="danger" title="Pesan belum terkirim">{error}</Alert>}
						<div className="ax-primary"><Button type="submit" size="lg" loading={busy}>{busy ? 'Mengirim' : 'Kirim pesan'}</Button></div>
					</form>
				</section>
			</div>

			{user && myTickets.length > 0 && (
				<section aria-labelledby="tickets-title" className="ax-form">
					<h2 id="tickets-title">Tiket saya</h2>
					<ul className="ax-list">
						{myTickets.map((t) => (
							<li key={t.id}>
								<div className="ax-row">
									<strong>{t.subject}</strong>
									<Badge>{TICKET_STATUS_LABEL[t.status] || t.status}</Badge>
								</div>
								<span className="ax-muted">{ticketCategoryLabel(t.category)}, {new Date(t.created).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
								{t.admin_note && <p className="ax-muted">Catatan admin: {t.admin_note}</p>}
							</li>
						))}
					</ul>
				</section>
			)}
		</Page>
	);
}
