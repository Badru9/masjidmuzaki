import { Button } from '@/components/arc/button/button';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import type { RecordModel } from 'pocketbase';
import {
	LayoutDashboard, BookOpen, FileText, Store, Package, ArrowUpDown,
	Globe, MapPin, Sparkles, Settings as SettingsIcon, LogOut, Menu, X, ShieldCheck,
	ArrowRight, CheckCircle2, AlertCircle, Loader2, Briefcase, CalendarDays, LifeBuoy, Palette,
} from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { useAuth } from '@/hooks/use-auth';
import { MASJID_MUZAKI_MARK } from '@/components/site-header';
import { BusinessForm } from '@/components/member/business-form';
import { Catalog } from '@/components/member/catalog';
import { CatalogImport } from '@/components/member/catalog-import';
import { WebsiteSaya } from '@/components/member/website-saya';
import { WebsiteContent } from '@/components/member/website-content';
import { Onboarding } from '@/components/member/onboarding';
import { PriceCalculator } from '@/components/member/price-calculator';
import { AiAssistant } from '@/components/member/ai-assistant';
import { MyTickets } from '@/components/member/my-tickets';
import { GoogleMaps } from '@/components/member/google-maps';
import { LembarKerja } from '@/components/member/lembar-kerja';
import { ProfileCompleteness } from '@/components/level/profile-completeness';
import {
	modules, approvedFinalTaskCount, totalFinalTasks,
	programCompleted, nextStep, moduleCompleted, type SubmissionLike,
} from '@/data/modules';
import { completeness } from '@/lib/business';
import { levelTitle } from '@/lib/level';

type IconType = typeof LayoutDashboard;

const NAV: { to: string; label: string; icon: IconType; end?: boolean }[] = [
	{ to: '/member', label: 'Ringkasan', icon: LayoutDashboard, end: true },
	{ to: '/belajar', label: 'Belajar', icon: BookOpen },
	{ to: '/level', label: 'Naik Level', icon: Sparkles },
	{ to: '/agenda', label: 'Agenda', icon: FileText },
	{ to: '/layanan', label: 'Layanan Usaha', icon: Briefcase },
	{ to: '/event', label: 'Event', icon: CalendarDays },
	{ to: '/member/lembar-kerja', label: 'Lembar Kerja', icon: FileText },
	{ to: '/member/profil-usaha', label: 'Profil Usaha', icon: Store },
	{ to: '/member/katalog-produk', label: 'Katalog Produk', icon: Package },
	{ to: '/member/impor-ekspor', label: 'Impor/Ekspor', icon: ArrowUpDown },
	{ to: '/member/website-saya', label: 'Website Saya', icon: Globe },
	{ to: '/member/konten-website', label: 'Konten Website', icon: Palette },
	{ to: '/member/google-maps', label: 'Google Maps', icon: MapPin },
	{ to: '/member/asisten-ai', label: 'Asisten AI', icon: Sparkles },
	{ to: '/member/tiket-bantuan', label: 'Tiket Bantuan', icon: LifeBuoy },
	{ to: '/member/pengaturan', label: 'Pengaturan', icon: SettingsIcon },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
	const { logout } = useAuth();
	return (
		<>
			<div className="mm-nav-label">Menu Peserta</div>
			{NAV.map(({ to, label, icon: Icon, end }) => (
				<NavLink
					key={to}
					to={to}
					end={end}
					className="mm-nav-item"
					onClick={onNavigate}
				>
					<Icon size={18} aria-hidden="true" /> {label}
				</NavLink>
			))}
			<div className="mm-nav-spacer" />
			<button
				type="button"
				className="mm-nav-item danger"
				onClick={() => { logout(); window.location.href = '/'; }}
			>
				<LogOut size={18} aria-hidden="true" /> Keluar
			</button>
		</>
	);
}

function Sidebar() {
	const { user } = useAuth();
	return (
		<aside className="mm-sidebar" aria-label="Navigasi peserta">
			<div className="mm-sidebar-brand">
				<img src={MASJID_MUZAKI_MARK} alt="Logo Masjid Muzaki" />
				<span>
					<strong>MasjidMuzaki.com</strong>
					<small>Area Peserta</small>
				</span>
			</div>
			<NavLinks />
		</aside>
	);
}

function MobileBar({ onOpen }: { onOpen: () => void }) {
	return (
		<div className="mm-mobilebar">
			<button type="button" className="mm-iconbtn" aria-label="Buka menu" onClick={onOpen}>
				<Menu size={22} aria-hidden="true" />
			</button>
			<strong>Area Peserta</strong>
			<span style={{ width: 44 }} aria-hidden="true" />
		</div>
	);
}

function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
	if (!open) return null;
	return (
		<div className="mm-drawer" data-open="true" role="dialog" aria-label="Menu peserta">
			<div className="mm-drawer-overlay" onClick={onClose} aria-hidden="true" />
			<div className="mm-drawer-panel">
				<div className="mm-drawer-head">
					<img src={MASJID_MUZAKI_MARK} alt="Logo Masjid Muzaki" style={{ height: 36 }} />
					<button type="button" className="mm-iconbtn" aria-label="Tutup menu" onClick={onClose}>
						<X size={20} aria-hidden="true" />
					</button>
				</div>
				<NavLinks onNavigate={onClose} />
			</div>
		</div>
	);
}

/** Readiness item status → label + class. */
function readinessStatus(kind: string, business: RecordModel | null, activeCount: number) {
	const b = business;
	switch (kind) {
		case 'profil':
			if (!b) return { label: 'Belum dimulai', cls: 's-idle' };
			if (!b.name || !b.description || !b.mainProduct) return { label: 'Perlu dilengkapi', cls: 's-progress' };
			return { label: 'Siap', cls: 's-ready' };
		case 'maps': {
			const s = b?.google_status || 'belum_dimulai';
			if (s === 'aktif') return { label: 'Sudah aktif', cls: 's-ready' };
			if (s === 'belum_dimulai') return { label: 'Belum dibuat', cls: 's-idle' };
			if (s === 'belum_memenuhi_syarat') return { label: 'Perlu diperbaiki', cls: 's-bad' };
			return { label: 'Sedang disiapkan', cls: 's-progress' };
		}
		case 'website': {
			const s = b?.website_status || 'incomplete';
			if (s === 'published') return { label: 'Terbit', cls: 's-live' };
			if (s === 'ready') return { label: 'Siap', cls: 's-ready' };
			return { label: 'Perlu dilengkapi', cls: 's-progress' };
		}
		case 'whatsapp':
			return b?.whatsapp
				? { label: 'Siap', cls: 's-ready' }
				: { label: 'Belum diisi', cls: 's-idle' };
		case 'katalog':
			return activeCount > 0
				? { label: 'Siap', cls: 's-ready' }
				: { label: 'Belum ada produk', cls: 's-idle' };
		case 'publikasi': {
			const s = b?.publication_status || 'draft';
			if (s === 'approved') return { label: 'Terbit', cls: 's-live' };
			if (s === 'submitted') return { label: 'Sedang ditinjau', cls: 's-review' };
			if (s === 'rejected') return { label: 'Ditolak/perlu perbaikan', cls: 's-bad' };
			return { label: 'Belum diajukan', cls: 's-idle' };
		}
		default:
			return { label: '-', cls: 's-idle' };
	}
}

function ReadinessGrid({ business, activeCount }: { business: RecordModel | null; activeCount: number }) {
	const items: { kind: string; label: string; hint: string }[] = [
		{ kind: 'profil', label: 'Profil Usaha', hint: 'Nama, deskripsi, produk utama' },
		{ kind: 'katalog', label: 'Katalog Produk', hint: 'Minimal satu produk aktif' },
		{ kind: 'whatsapp', label: 'WhatsApp', hint: 'Nomor untuk dihubungi pembeli' },
		{ kind: 'maps', label: 'Google Maps', hint: 'Status Google Business Profile' },
		{ kind: 'website', label: 'Website Usaha', hint: 'Status rumah digital' },
		{ kind: 'publikasi', label: 'Pengajuan Publikasi', hint: 'Status tinjauan admin' },
	];
	return (
		<div className="mm-ready">
			{items.map((it) => {
				const s = readinessStatus(it.kind, business, activeCount);
				return (
					<div className="mm-ready-item" key={it.kind}>
						<div className="mm-ready-top">
							<strong>{it.label}</strong>
							<span className={`mm-ready-status ${s.cls}`}>{s.label}</span>
						</div>
						<small>{it.hint}</small>
					</div>
				);
			})}
		</div>
	);
}

function Summary({ user, business, products, subs, levelProg, loading, error }: {
	user: RecordModel;
	business: RecordModel | null;
	products: RecordModel[];
	subs: RecordModel[];
	levelProg: RecordModel | null;
	loading: boolean;
	error: string;
}) {
	const activeCount = products.filter((p) => p.product_status === 'active').length;
	const approvedCount = approvedFinalTaskCount(subs as SubmissionLike[]);
	const progressPct = Math.round((approvedCount / totalFinalTasks) * 100);
	const comp = completeness(business, activeCount);
	const isAdmin = user?.role === 'admin';
	const allDone = programCompleted(subs as SubmissionLike[]);
	const step = nextStep(subs as SubmissionLike[]);

	// Determine the single primary next action.
	let primaryAction: { to: string; label: string } | null = null;
	if (!business) {
		primaryAction = { to: '/member/profil-usaha', label: 'Lengkapi profil usaha' };
	} else if (activeCount === 0) {
		primaryAction = { to: '/member/katalog-produk', label: 'Tambahkan produk pertama' };
	} else if (!business.whatsapp) {
		primaryAction = { to: '/member/profil-usaha', label: 'Hubungkan WhatsApp' };
	} else if ((business.google_status || 'belum_dimulai') === 'belum_dimulai') {
		primaryAction = { to: '/member/google-maps', label: 'Hubungkan Google Maps' };
	} else if (business.website_status !== 'published' && business.publication_status !== 'submitted') {
		primaryAction = { to: '/member/website-saya', label: 'Periksa & ajukan website' };
	} else if (step) {
		primaryAction = { to: '/belajar/' + step.moduleSlug + '/' + step.lesson, label: 'Lanjutkan belajar' };
	}

	if (loading) {
		return (
			<>
				<div className="mm-skeleton mm-skel-block" />
				<div className="mm-skeleton mm-skel-block" />
			</>
		);
	}

	if (error) {
		return (
			<div className="mm-state">
				<div className="mm-state-icon"><AlertCircle size={24} aria-hidden="true" /></div>
				<h3>Data belum dapat dimuat</h3>
				<p>{error}</p>
				<Button className="ax-teal" onClick={() => window.location.reload()}>Muat ulang</Button>
			</div>
		);
	}

	return (
		<>
			{/* Greeting */}
			<div className="mm-greet">
				<h1>Assalamu'alaikum, {user?.name || 'Sahabat'}.</h1>
				<p className="mm-sub">
					{business
						? `Usaha: ${business.name || 'belum diberi nama'}, lanjutkan langkah berikutnya untuk menyiapkan usaha Anda.`
						: 'Lengkapi data awal usaha Anda untuk memulai rumah digital.'}
				</p>
				<div className="mm-greet-meta">
					<Link className="mm-chip" to="/level">Level {levelProg?.current_level ?? 1} · {levelTitle(levelProg?.current_level ?? 1)}</Link>
					{business && <span className="mm-chip">{business.name || 'Tanpa nama'}</span>}
					<span className="mm-chip muted">Status: {user?.participant_status || 'pending'}</span>
					{business?.website_status === 'published'
						? <span className="mm-chip ok">Website terbit</span>
						: <span className="mm-chip warn">Website belum terbit</span>}
				</div>
			</div>

			{/* Next step, priority */}
			{primaryAction && (
				<div className="mm-next">
					<h2>{primaryAction.label}</h2>
					<p>Satu langkah kecil hari ini cukup untuk memajukan usahamu.</p>
					<Link className="mm-btn" to={primaryAction.to}>
						Mulai sekarang <ArrowRight size={16} aria-hidden="true" />
					</Link>
				</div>
			)}

			{allDone && (
				<div className="mm-notice success">
					<div className="mm-notice-row">
						<CheckCircle2 size={18} aria-hidden="true" />
						<span>Program praktik selesai. Semua enam tugas akhir modul telah disetujui admin.</span>
					</div>
				</div>
			)}

			<ProfileCompleteness user={user} business={business} />

			{/* Stats */}
			<div className="mm-stats">
				<div className="mm-stat">
					<div className="mm-stat-label">Progres Belajar</div>
					<strong>{approvedCount} / {totalFinalTasks}</strong>
					<small>modul selesai</small>
					<div className="mm-bar" style={{ marginTop: 10 }}><span style={{ width: `${progressPct}%` }} /></div>
				</div>
				<div className="mm-stat">
					<div className="mm-stat-label">Kelengkapan Usaha</div>
					<strong>{comp.pct}%</strong>
					<small>{business ? business.name : 'Belum ada usaha'}</small>
					<div className="mm-bar" style={{ marginTop: 10 }}><span style={{ width: `${comp.pct}%` }} /></div>
				</div>
				<div className="mm-stat">
					<div className="mm-stat-label">Produk Aktif</div>
					<strong>{activeCount}</strong>
					<small>dari {products.length} produk</small>
				</div>
			</div>

			{/* Readiness */}
			<div className="mm-panel">
				<h2>Kesiapan Rumah Digital</h2>
				<p>Status setiap komponen usaha Anda. Pastikan semuanya berstatus Siap atau Terbit sebelum mengajukan publikasi.</p>
				<ReadinessGrid business={business} activeCount={activeCount} />
			</div>

			{/* Learning modules */}
			<div className="mm-panel">
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
					<h2 style={{ margin: 0 }}>Bekal Praktik</h2>
					<Link className="mm-textlink" to="/belajar">Semua materi <ArrowRight size={15} aria-hidden="true" /></Link>
				</div>
				<div className="mm-module-grid">
					{modules.map((m) => {
						const done = moduleCompleted(subs as SubmissionLike[], m.slug);
						return (
							<Link className="mm-module-card" to={'/belajar/' + m.slug} key={m.slug}>
								<div className="mm-module-top">
									<span className="mm-module-num">{m.duration}</span>
									<span className={`mm-module-status ${done ? 'done' : 'todo'}`}>{done ? 'Selesai' : 'Belum'}</span>
								</div>
								<h3>{m.title}</h3>
								<p>{m.output}</p>
								<small>{m.lessons.length} pelajaran + 1 tugas akhir</small>
							</Link>
						);
					})}
				</div>
			</div>

			{isAdmin && (
				<div className="mm-notice info">
					<div className="mm-notice-row">
						<ShieldCheck size={18} aria-hidden="true" />
						<span>Akun Anda memiliki akses admin. <Link to="/admin" style={{ color: 'var(--accent)', fontWeight: 500 }}>Buka Panel Admin →</Link></span>
					</div>
				</div>
			)}

			<PriceCalculator />
		</>
	);
}

function Settings({ user }: { user: RecordModel }) {
	const [name, setName] = useState(user?.name || '');
	const [phone, setPhone] = useState(user?.phone || '');
	const [mosque, setMosque] = useState(user?.mosque_or_community || '');
	const [city, setCity] = useState(user?.city || '');
	const [consent, setConsent] = useState(!!user?.consent_data_use);
	const [message, setMessage] = useState('');
	const [busy, setBusy] = useState(false);
	const { logout } = useAuth();

	return (
		<>
			<h1>Pengaturan Akun</h1>
			<p>Kelola data akun dan keamanan Anda. Profil minimal 80% & email terverifikasi membuka Level 1.</p>
			<ProfileCompleteness user={user} business={null} />
			<form className="mm-panel" onSubmit={async (e) => {
				e.preventDefault();
				setBusy(true);
				setMessage('');
				try {
					await pb.collection('users').update(user.id, {
						name, phone, mosque_or_community: mosque, city, consent_data_use: consent,
					});
					setMessage('Data peserta disimpan.');
					window.dispatchEvent(new Event('auth-update'));
				} catch {
					setMessage('Data belum dapat disimpan. Coba lagi.');
				} finally {
					setBusy(false);
				}
			}}>
				<h2>Data Peserta</h2>
				<div className="mm-field-grid">
					<label className="mm-field"><span>Nama peserta</span>
						<input className="mm-input" value={name} onChange={(e) => setName(e.target.value)} />
					</label>
					<label className="mm-field"><span>Nomor WhatsApp</span>
						<input className="mm-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="6281234567890" />
					</label>
					<label className="mm-field"><span>Masjid/komunitas asal</span>
						<input className="mm-input" value={mosque} onChange={(e) => setMosque(e.target.value)} />
					</label>
					<label className="mm-field"><span>Kota/kecamatan</span>
						<input className="mm-input" value={city} onChange={(e) => setCity(e.target.value)} />
					</label>
				</div>
				<label className="mm-check" style={{ marginTop: 14 }}>
					<input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
					Saya menyetujui penggunaan data saya untuk program Masjid Muzaki.
				</label>
				<p>Email: <strong>{user?.email}</strong> {user?.verified ? <span className="mm-chip ok" style={{ marginLeft: 6 }}>Terverifikasi</span> : <span className="mm-chip warn" style={{ marginLeft: 6 }}>Belum terverifikasi</span>}</p>
				{!user?.verified && user?.email && (
					<div className="mm-toolbar">
						<Button variant="secondary" size="sm" type="button" onClick={async () => {
							try { await pb.collection('users').requestVerification(String(user.email)); setMessage('Email verifikasi dikirim. Periksa kotak masuk Anda.'); }
							catch { setMessage('Email verifikasi belum terkirim. Coba lagi.'); }
						}}>Kirim ulang email verifikasi</Button>
					</div>
				)}
				<p>Status peserta: {user?.participant_status || 'pending'}</p>
				<div className="mm-toolbar">
					<Button className="ax-teal" type="submit" disabled={busy}>
						{busy ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Menyimpan…</> : 'Simpan data peserta'}
					</Button>
				</div>
			</form>
			<div className="mm-panel">
				<h2>Keamanan</h2>
				<div className="mm-toolbar">
					<Button variant="secondary" onClick={async () => {
						try {
							await pb.collection('users').requestPasswordReset(user.email);
							setMessage('Tautan ganti kata sandi dikirim ke email Anda.');
						} catch {
							setMessage('Belum dapat mengirim email. Coba lagi nanti.');
						}
					}}>Ganti kata sandi</Button>
					<Button variant="secondary" onClick={() => { logout(); window.location.href = '/'; }}>Keluar akun</Button>
				</div>
			</div>
			{message && (
				<div className="mm-notice info" role="status">
					<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>{message}</span></div>
				</div>
			)}
		</>
	);
}

export function Workspace() {
	const { user, isLoading, logout } = useAuth();
	const { pathname } = useLocation();
	const [business, setBusiness] = useState<RecordModel | null>(null);
	const [products, setProducts] = useState<RecordModel[]>([]);
	const [subs, setSubs] = useState<RecordModel[]>([]);
	const [levelProg, setLevelProg] = useState<RecordModel | null>(null);
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(true);
	const [drawerOpen, setDrawerOpen] = useState(false);

	useEffect(() => {
		if (!user) return;
		Promise.all([
			pb.collection('businesses').getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) }),
			pb.collection('catalog').getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) }),
			pb.collection('lesson_submissions').getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) }),
			pb.collection('level_progress').getFullList({ filter: pb.filter('owner = {:id}', { id: user.id }) }),
		])
			.then(([b, p, s, lp]) => {
				setBusiness(b[0] ?? null);
				setProducts(p);
				setSubs(s);
				setLevelProg(lp[0] ?? null);
			})
			.catch(() => setError('Data belum dapat dimuat. Silakan muat ulang halaman.'))
			.finally(() => setLoading(false));
	}, [user]);

	if (isLoading) {
		return (
			<div className="mm-shell">
				<div className="mm-main" style={{ padding: 60 }}>
					<div className="mm-skeleton mm-skel-block" />
					<div className="mm-skeleton mm-skel-block" />
				</div>
			</div>
		);
	}

	const page = pathname.split('/')[2] ?? '';
	const activeCount = products.filter((p) => p.product_status === 'active').length;

	return (
		<div className="mm-shell">
			<Sidebar />
			<div>
				<MobileBar onOpen={() => setDrawerOpen(true)} />
				<MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
				<main className="mm-main">
					{error && page === '' && (
						<div className="mm-notice error">
							<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>{error}</span></div>
						</div>
					)}					{page === '' && (
						!business && !loading
							? <Onboarding user={user!} onDone={setBusiness} />
							: <Summary user={user!} business={business} products={products} subs={subs} levelProg={levelProg} loading={loading} error={error} />
					)}
					{page === 'profil-usaha' && (
						<>
							<h1>Profil Usaha</h1>
							<p>Rapikan identitas usahamu. Informasi ini tampil di website publik usahamu.</p>
							<BusinessForm business={business} onSaved={setBusiness} />
						</>
					)}
					{page === 'katalog-produk' && <Catalog />}
					{page === 'impor-ekspor' && (
						<>
							<h1>Impor & Ekspor Katalog</h1>
							<p>Impor katalog dari berkas CSV/XLSX, atau ekspor katalog Anda. Modal produk tidak diimpor dan tidak diekspor.</p>
							<CatalogImport onDone={() => {
								pb.collection('catalog').getFullList({ filter: pb.filter('owner = {:id}', { id: user?.id }), sort: '-updated' })
									.then(setProducts).catch(() => {});
							}} />
						</>
					)}
					{page === 'website-saya' && <WebsiteSaya business={business} activeCount={activeCount} onBusiness={setBusiness} />}
				{page === 'konten-website' && <WebsiteContent business={business} onSaved={setBusiness} />}
					{page === 'google-maps' && <GoogleMaps business={business} onSaved={setBusiness} />}
					{page === 'asisten-ai' && <AiAssistant />}
				{page === 'tiket-bantuan' && <MyTickets />}
					{page === 'lembar-kerja' && <LembarKerja subs={subs} loading={loading} />}
					{page === 'pengaturan' && <Settings user={user!} />}
				</main>
			</div>
		</div>
	);
}
