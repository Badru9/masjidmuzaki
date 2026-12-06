import { NavLink, useLocation } from 'react-router';
import { BookOpen, CalendarDays, Rocket, Store, User, type LucideIcon } from 'lucide-react';

interface NavItem { to: string; label: string; icon: LucideIcon; primary?: boolean; }

const ITEMS: NavItem[] = [
	{ to: '/belajar', label: 'Belajar', icon: BookOpen },
	{ to: '/agenda', label: 'Agenda', icon: CalendarDays },
	{ to: '/level', label: 'Naik Level', icon: Rocket, primary: true },
	{ to: '/member/profil-usaha', label: 'Usaha Saya', icon: Store },
	{ to: '/member/pengaturan', label: 'Akun Saya', icon: User },
];

export function MobileBottomNav() {
	return (
		<nav className="mm-bottomnav" aria-label="Navigasi bawah peserta">
			{ITEMS.map(({ to, label, icon: Icon, primary }) => (
				<NavLink
					key={to}
					to={to}
					className={({ isActive }) =>
						`mm-bottomnav-item${primary ? ' primary' : ''}${isActive ? ' active' : ''}`
					}
				>
					<span className="mm-bottomnav-icon"><Icon size={primary ? 22 : 20} aria-hidden="true" /></span>
					<span className="mm-bottomnav-label">{label}</span>
				</NavLink>
			))}
		</nav>
	);
}

const PARTICIPANT_PREFIXES = ['/member', '/belajar', '/level', '/agenda'];

/** Renders the bottom nav only on participant routes (member/belajar/level/agenda). */
export function ParticipantBottomNav() {
	const { pathname } = useLocation();
	if (!PARTICIPANT_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + '/') || pathname === p)) return null;
	return <MobileBottomNav />;
}
