import { Link } from 'react-router';
import { openCookiePreferences } from '@/lib/cookie-consent';
import { MASJID_MUZAKI_MARK } from '@/components/site-header';

export function SiteFooter() {
	return (
		<footer className="ax-footer">
			<div className="ax-footer-grid">
				<div className="ax-footer-brand">
					<img src={MASJID_MUZAKI_MARK} alt="" width={72} height={33} />
					<div>
						<strong>MasjidMuzaki.com</strong>
						<p>Program pemberdayaan ekonomi jamaah. Dari jamaah, tumbuh menjadi seller yang berdampak.</p>
					</div>
				</div>
				<nav aria-label="Seminar">
					<h2>Seminar</h2>
					<Link to="/seminar">AI for Business</Link>
					<Link to="/hubungi">Hubungi panitia</Link>
					<Link to="/member">Area peserta</Link>
				</nav>
				<nav aria-label="Rumah program">
					<h2>Rumah program</h2>
					<a href="https://masjidmuzaki.com">masjidmuzaki.com</a>
					<button type="button" onClick={() => openCookiePreferences()}>Pengaturan cookie</button>
				</nav>
			</div>
			<p className="ax-footer-note">© 2026 Masjid Muzaki</p>
		</footer>
	);
}
