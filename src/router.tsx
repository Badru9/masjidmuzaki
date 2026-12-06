import { createBrowserRouter, type RouteObject } from 'react-router';
import { Layout, NotFound, RootError } from '@/layout';

type RouteModule = {
	default: React.ComponentType;
	loader?: () => unknown;
	meta?: unknown;
};

/** Rute dimuat saat dibuka (code splitting). Isi `meta` dibaca oleh RouteMeta. */
const page = (load: () => Promise<RouteModule>): Pick<RouteObject, 'lazy'> => ({
	lazy: async () => {
		const m = await load();

		return { Component: m.default, loader: m.loader as RouteObject['loader'], handle: { meta: m.meta } };
	},
});

export const router = createBrowserRouter([
	{
		Component: Layout,
		ErrorBoundary: RootError,
		HydrateFallback: () => <p style={{ padding: 32 }}>Memuat…</p>,
		children: [
			{ index: true, ...page(() => import('@/routes/home')) },
			{ path: 'seminar', ...page(() => import('@/routes/seminar')) },
			{ path: 'login', ...page(() => import('@/routes/login')) },
			{ path: 'daftar', ...page(() => import('@/routes/daftar')) },
			{ path: 'atur-ulang-sandi', ...page(() => import('@/routes/atur-ulang-sandi')) },
			{ path: 'verifikasi-email', ...page(() => import('@/routes/verifikasi-email')) },
			{ path: 'lupa-password', ...page(() => import('@/routes/lupa-password')) },
			{ path: 'member/*', ...page(() => import('@/routes/member')) },
			{ path: 'level', ...page(() => import('@/routes/level')) },
			{ path: 'agenda', ...page(() => import('@/routes/agenda')) },
			{ path: 'dashboard', ...page(() => import('@/routes/dashboard')) },
			{ path: 'belajar/:module?/:lesson?', ...page(() => import('@/routes/learning')) },
			{ path: 'usaha', ...page(() => import('@/routes/directory')) },
			{ path: 'usaha/:slug', ...page(() => import('@/routes/business')) },
			{ path: 'layanan/:serviceId?', ...page(() => import('@/routes/layanan')) },
			{ path: 'hubungi', ...page(() => import('@/routes/hubungi')) },
			{ path: 'jejaring', ...page(() => import('@/routes/jejaring')) },
			{ path: 'event', ...page(() => import('@/routes/event')) },
			{ path: 'event/:slug', ...page(() => import('@/routes/event')) },
			{ path: 'admin/*', ...page(() => import('@/routes/admin')) },
			{ path: '*', Component: NotFound },
		],
	},
]);
