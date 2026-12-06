import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { CalendarDays, Clock, CreditCard, Laptop, MapPin, MessageCircle, Wifi } from 'lucide-react';
import { Badge } from '@/components/arc/badge/badge';
import { FaqSection } from '@/components/arc/blocks/faq-section/faq-section';
import { CopyButton } from '@/components/arc/copy-button/copy-button';
import { FAQS, SEMINAR, whatsappUrl } from '@/data/seminar';

const CTA = 'Daftar lewat WhatsApp';
const REQUIREMENT_ICONS = [CreditCard, Laptop, Wifi];

export function WhatsAppLink({ className = '', children = CTA, tabIndex }: { className?: string; children?: string; tabIndex?: number }) {
	return (
		<a className={`ax-link-button ${className}`} href={whatsappUrl} target="_blank" rel="noreferrer" tabIndex={tabIndex}>
			<MessageCircle aria-hidden="true" size={20} strokeWidth={1.75} />{children}
		</a>
	);
}

/** Tombol bawah di ponsel: muncul setelah tombol hero lewat, hilang saat bagian pendaftaran terlihat. */
function StickyCta() {
	const [pastHero, setPastHero] = useState(false);
	const [targetVisible, setTargetVisible] = useState(false);

	useEffect(() => {
		const hero = document.getElementById('hero-cta');
		const target = document.getElementById('daftar');

		if (!hero || !target) return;

		const heroObserver = new IntersectionObserver(([entry]) => setPastHero(!entry!.isIntersecting && entry!.boundingClientRect.top < 0));
		const targetObserver = new IntersectionObserver(([entry]) => setTargetVisible(entry!.isIntersecting), { threshold: 0.1 });

		heroObserver.observe(hero);
		targetObserver.observe(target);

		return () => {
			heroObserver.disconnect();
			targetObserver.disconnect();
		};
	}, []);

	const visible = pastHero && !targetVisible;

	return (
		<div className="ax-sticky-cta" data-visible={visible || undefined} inert={!visible}>
			<WhatsAppLink className="primary large" />
		</div>
	);
}

export function SeminarLanding() {
	const { speaker, admin } = SEMINAR;
	const [first, ...rest] = SEMINAR.title.split(' for ');

	return (
		<div className="arc" data-accent="blue">
			<header className="ax-container ax-site-header">
				<Link className="ax-logos" to="/" aria-label="Ke beranda Masjid Muzaki">
					<img src="/logo-masjidmuzaki.png" alt="masjidmuzaki.com, menebar manfaat" width={88} height={60} />
					<span className="ax-divider" aria-hidden="true" />
					<img src="/logo-masjid-sejuta-pemuda.png" alt="Masjid Sejuta Pemuda" width={118} height={48} />
				</Link>
				<WhatsAppLink className="ax-header-cta">Daftar</WhatsAppLink>
			</header>

			<main>
				<section className="ax-container ax-hero" aria-labelledby="hero-title">
					<div className="ax-hero-copy">
						<Badge tone="info" size="lg" pill outline>{SEMINAR.label}</Badge>
						<h1 id="hero-title">
							{first} for <span>{rest.join(' for ')}</span>
						</h1>
						<p className="ax-lead">{SEMINAR.tagline}</p>
						<p className="ax-speaker">
							<strong>{speaker.name}</strong>
							Pemateri, {speaker.role}
						</p>
						<div id="hero-cta" className="ax-actions">
							<WhatsAppLink className="primary large" />
						</div>
					</div>
					<img className="ax-hero-photo" src={speaker.photo} alt={`${speaker.name} bersama robot asisten AI`} width={780} height={965} fetchPriority="high" />
				</section>

				<div className="ax-container">
					<dl className="ax-info">
						<div>
							<CalendarDays aria-hidden="true" size={24} strokeWidth={1.75} />
							<dt>Tanggal</dt>
							<dd>{SEMINAR.date}</dd>
						</div>
						<div>
							<Clock aria-hidden="true" size={24} strokeWidth={1.75} />
							<dt>Waktu</dt>
							<dd>{SEMINAR.time}</dd>
						</div>
						<div>
							<MapPin aria-hidden="true" size={24} strokeWidth={1.75} />
							<dt>Lokasi</dt>
							<dd>{SEMINAR.venue}</dd>
						</div>
					</dl>
				</div>

				<section className="ax-container ax-section" aria-labelledby="requirements-title">
					<h2 id="requirements-title">Syarat dan ketentuan</h2>
					<ul className="ax-requirements">
						{SEMINAR.requirements.map((text, index) => {
							const Icon = REQUIREMENT_ICONS[index % REQUIREMENT_ICONS.length]!;

							return <li key={text}><Icon aria-hidden="true" size={24} strokeWidth={1.75} />{text}</li>;
						})}
					</ul>
				</section>

				<section id="daftar" className="ax-container" aria-labelledby="register-title">
					<div className="ax-register">
						<h2 id="register-title">Amankan tempat Anda</h2>
						<p>Hubungi admin registrasi. Pesan pembuka sudah kami siapkan.</p>
						<WhatsAppLink className="inverse large" />
						<p className="ax-number">
							Admin registrasi: <strong>{admin.display}</strong>
							<CopyButton iconOnly variant="plain" label="Salin nomor admin" value={admin.display.replace(/\s/g, '')} />
						</p>
					</div>
				</section>

				<FaqSection title="Pertanyaan umum" description="" items={FAQS} contact={null} />
			</main>

			<footer className="ax-container ax-site-footer">
				<p>© 2026 Masjid Muzaki</p>
			</footer>

			<StickyCta />
		</div>
	);
}
