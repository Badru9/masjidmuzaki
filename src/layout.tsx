import { isRouteErrorResponse, Outlet, ScrollRestoration, useLocation, useRouteError } from 'react-router';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { CookieBanner } from '@/components/cookie-banner';
import { AskHost } from '@/components/ask';
import { ParticipantBottomNav } from '@/components/member/mobile-bottom-nav';
import { RouteMeta } from '@/lib/route-meta';

/** Kerangka semua halaman: kepala, isi, kaki, dan pengelola meta tag. */
export function Layout() {
	// Halaman seminar adalah landing page tersendiri, dengan kepala dan kaki halamannya sendiri.
	const standalone = useLocation().pathname.replace(/\/$/, '') === '/seminar';

	return (
		<>
			<RouteMeta />
			<a className="ax-skip-link" href="#konten">Lewati ke konten</a>
			{!standalone && <SiteHeader />}
			<div id="konten" tabIndex={-1} style={{ outline: 'none' }}>
				<Outlet />
			</div>
			{!standalone && <SiteFooter />}
			<ParticipantBottomNav />
			<AskHost />
			<CookieBanner />
			<ScrollRestoration />
		</>
	);
}

export function NotFound() {
	return <ErrorPage status={404} />;
}

export function RootError() {
	const error = useRouteError();
	const status = isRouteErrorResponse(error) ? error.status : 500;

	return <ErrorPage status={status} />;
}

function ErrorPage({ status }: { status: number }) {
	const message = status === 404 ? 'Halaman tidak ditemukan' : 'Terjadi kendala';
	const details = status === 404
		? 'Alamat yang Anda buka tidak ada atau sudah dipindahkan.'
		: 'Maaf, halaman gagal dimuat. Silakan coba lagi sebentar lagi.';

	return (
		<main style={{ padding: '72px 20px' }}>
			<title>{`${message} | Masjid Muzaki`}</title>
			<meta name="robots" content="noindex" />
			<div style={{ maxWidth: 640, margin: '0 auto' }}>
				<h1>{message}</h1>
				<p>{details}</p>
				<div style={{ display: 'flex', gap: 16, marginTop: 24 }}>
					<a className="button" href="/">Kembali ke beranda</a>
					<a href="/seminar">Lihat seminar</a>
				</div>
			</div>
		</main>
	);
}
