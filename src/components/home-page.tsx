import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/arc/badge/badge';
import { WhatsAppLink } from '@/components/seminar/landing';
import { SEMINAR } from '@/data/seminar';
import { modules } from '@/data/modules';
import { SERVICES } from '@/data/services';

const STAGES = [
	{ name: 'Cari Usaha', note: 'Belum punya ide, atau sudah punya ide tetapi belum mulai menjual. Temukan dan uji ide.' },
	{ name: 'Cari Duit', note: 'Sudah mulai atau sudah berjualan. Bangun penjualan yang rutin dan sehat.' },
	{ name: 'Cari Tambahan', note: 'Penjualan sudah stabil. Perkuat sistem, tim, dan pertumbuhan.' },
];

const EXPLORE = [
	{ to: '/belajar', title: 'Materi belajar', note: `${modules.length} modul praktik untuk seller` },
	{ to: '/layanan', title: 'Layanan usaha', note: `${SERVICES.length} layanan pendampingan` },
	{ to: '/event', title: 'Event praktik', note: 'Jadwal belajar bersama mentor dan jamaah' },
	{ to: '/usaha', title: 'Usaha jamaah', note: 'Direktori usaha yang sudah disetujui' },
	{ to: '/jejaring', title: 'Jejaring masjid', note: 'Masjid mitra yang sudah terverifikasi' },
];

export function Home() {
	const [first, ...rest] = SEMINAR.title.split(' for ');

	return (
		<main className="arc ax-home" data-accent="blue">
			<section className="ax-container" aria-labelledby="spotlight-title">
				<div className="ax-spotlight">
					<div>
						<Badge tone="info" size="lg" pill outline>{SEMINAR.label}</Badge>
						<h1 id="spotlight-title">{first} for <span>{rest.join(' for ')}</span></h1>
						<p className="ax-lead">{SEMINAR.tagline}</p>
						<p className="ax-meta">{SEMINAR.date}, {SEMINAR.time}<br />{SEMINAR.venue}, bersama {SEMINAR.speaker.name}</p>
						<div className="ax-actions">
							<WhatsAppLink className="primary large" />
							<Link className="ax-link-button large" to="/seminar">Lihat detail seminar</Link>
						</div>
					</div>
					<img src={SEMINAR.speaker.photo} alt={`${SEMINAR.speaker.name} bersama robot asisten AI`} width={780} height={965} fetchPriority="high" />
				</div>
			</section>

			<section className="ax-container ax-section" aria-labelledby="about-title">
				<h2 id="about-title">Dari jamaah, tumbuh menjadi seller yang berdampak</h2>
				<p className="ax-sub">Program pemberdayaan ekonomi jamaah, dengan titik mulai sesuai kondisi usaha Anda.</p>
				<ol className="ax-columns">
					{STAGES.map((stage) => (
						<li key={stage.name}>
							<h3>{stage.name}</h3>
							<p>{stage.note}</p>
						</li>
					))}
				</ol>
			</section>

			<section className="ax-container" aria-labelledby="explore-title">
				<h2 id="explore-title">Jelajahi Masjid Muzaki</h2>
				<ul className="ax-links">
					{EXPLORE.map((item) => (
						<li key={item.to}>
							<Link to={item.to}>
								<span><strong>{item.title}</strong><small>{item.note}</small></span>
								<ArrowRight aria-hidden="true" size={20} strokeWidth={1.75} />
							</Link>
						</li>
					))}
				</ul>
			</section>
		</main>
	);
}
