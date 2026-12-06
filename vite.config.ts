import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { SEMINAR } from './src/data/seminar';
import { modules } from './src/data/modules';

const escapeHtml = (v: string) => v.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

/**
 * Saat build, tulis halaman statis yang tidak butuh server:
 * - `/` dan `/seminar` dengan meta tag lengkap (pratinjau WhatsApp dan mesin pencari membaca HTML, bukan hasil JavaScript),
 * - sitemap.xml, robots.txt, dan llms.txt.
 * Halaman lain mengisi meta tag-nya di browser lewat RouteMeta.
 */
function staticPages(origin: string): Plugin {
	return {
		name: 'static-pages',
		apply: 'build',
		closeBundle() {
			const dist = path.resolve('dist');
			const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
			const pages = [
				{
					path: '/',
					title: 'Masjid Muzaki: training AI for Business dan program usaha jamaah',
					description: 'Program pemberdayaan ekonomi jamaah. Ikuti training exclusive AI for Business di Aula Masjid Sejuta Pemuda.',
				},
				{
					path: '/seminar',
					title: `${SEMINAR.title}: training exclusive Masjid Muzaki`,
					description: `Training exclusive ${SEMINAR.title} bersama ${SEMINAR.speaker.name} di ${SEMINAR.venue}. Jadwal menyusul, daftar lewat WhatsApp.`,
				},
			];

			for (const page of pages) {
				const url = origin + (page.path === '/' ? '/' : page.path);
				const tags = [
					`<meta data-static name="description" content="${escapeHtml(page.description)}" />`,
					`<link data-static rel="canonical" href="${url}" />`,
					`<meta data-static property="og:type" content="website" />`,
					`<meta data-static property="og:url" content="${url}" />`,
					`<meta data-static property="og:title" content="${escapeHtml(page.title)}" />`,
					`<meta data-static property="og:description" content="${escapeHtml(page.description)}" />`,
					`<meta data-static property="og:image" content="${origin}/og-seminar.png" />`,
					`<meta data-static name="twitter:card" content="summary_large_image" />`,
				].join('\n\t\t');
				const html = shell.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(page.title)}</title>\n\t\t${tags}`);
				const file = page.path === '/' ? 'index.html' : path.join(page.path.slice(1), 'index.html');

				fs.mkdirSync(path.dirname(path.join(dist, file)), { recursive: true });
				fs.writeFileSync(path.join(dist, file), html);
			}

			const paths = ['/', '/seminar', '/belajar', '/hubungi', ...modules.map((m) => `/belajar/${m.slug}`)];

			fs.writeFileSync(
				path.join(dist, 'sitemap.xml'),
				`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `\t<url><loc>${origin}${p}</loc></url>`).join('\n')}\n</urlset>\n`,
			);
			fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
			fs.writeFileSync(
				path.join(dist, 'llms.txt'),
				`# Program Masjid Muzaki\n\nGerakan belajar bisnis berbasis masjid. Sedikit teori, banyak praktik.\n\n## Materi praktik\n${modules.map((m) => `- [${m.title}](${origin}/belajar/${m.slug}): ${m.goal}`).join('\n')}\n`,
			);
		},
	};
}

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), '');
	const origin = (env.VITE_SITE_ORIGIN || 'https://www.masjidmuzaki.com').replace(/\/$/, '');
	// Saat pengembangan, permintaan /api diteruskan ke server (npm run dev:server).
	const proxy = { '/api': { target: env.API_PROXY || 'http://127.0.0.1:8787', changeOrigin: true } };

	return {
		plugins: [react(), staticPages(origin)],
		resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
		server: { port: 3000, proxy },
		preview: { port: 3000, proxy },
		build: { outDir: 'dist' },
	};
});
