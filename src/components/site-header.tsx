import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import { Button } from '@/components/arc/button/button';
import { useAuth } from '@/hooks/use-auth';

export const MASJID_MUZAKI_MARK = '/logo-masjid-muzaki-mark.png';

const LINKS = [
	['/seminar', 'Seminar'],
	['/belajar', 'Belajar'],
	['/event', 'Event'],
	['/usaha', 'Usaha jamaah'],
	['/hubungi', 'Hubungi'],
] as const;

export function SiteHeader() {
	const { isAuthed, isLoading, user, logout } = useAuth();
	const [open, setOpen] = useState(false);
	const signedIn = isAuthed && !isLoading;

	return (
		<header className="ax-header">
			<div className="ax-header-row">
				<Link to="/" className="ax-brand" onClick={() => setOpen(false)}>
					<img src={MASJID_MUZAKI_MARK} alt="" width={64} height={30} />
					<span><strong>MasjidMuzaki.com</strong><small>Peradaban Besar Dimulai dari Masjid</small></span>
				</Link>
				<nav className="ax-nav" aria-label="Utama">
					{LINKS.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
				</nav>
				<div className="ax-header-actions">
					{signedIn ? (
						<>
							{user?.role === 'admin' && <Link className="ax-link-button" to="/admin"><ShieldCheck aria-hidden="true" size={16} strokeWidth={1.75} />Admin</Link>}
							<Link className="ax-link-button primary" to="/member">Area peserta</Link>
							<Button variant="ghost" aria-label="Keluar" onClick={() => { logout(); window.location.href = '/'; }}><LogOut aria-hidden="true" size={16} strokeWidth={1.75} /></Button>
						</>
					) : (
						<>
							<Link className="ax-link-button ghost" to="/login">Masuk</Link>
							<Link className="ax-link-button primary" to="/seminar">Daftar seminar</Link>
						</>
					)}
				</div>
				<Button className="ax-menu-button" variant="secondary" aria-expanded={open} aria-controls="menu-seluler" aria-label={open ? 'Tutup menu' : 'Buka menu'} onClick={() => setOpen((v) => !v)}>
					{open ? <X aria-hidden="true" size={18} strokeWidth={1.75} /> : <Menu aria-hidden="true" size={18} strokeWidth={1.75} />}
				</Button>
			</div>
			{open && (
				<nav id="menu-seluler" className="ax-drawer" aria-label="Menu seluler">
					{LINKS.map(([to, label]) => <Link key={to} to={to} onClick={() => setOpen(false)}>{label}</Link>)}
					<Link to={signedIn ? '/member' : '/login'} onClick={() => setOpen(false)}>{signedIn ? 'Area peserta' : 'Masuk'}</Link>
					{signedIn && user?.role === 'admin' && <Link to="/admin" onClick={() => setOpen(false)}>Admin</Link>}
				</nav>
			)}
		</header>
	);
}
