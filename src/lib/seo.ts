/**
 * Menyusun tag yang dibutuhkan halaman yang bisa diindeks (judul, deskripsi,
 * canonical, Open Graph, kartu X, dan JSON-LD) dari satu panggilan di `meta`
 * milik rute. `RouteMeta` (src/lib/route-meta.tsx) yang merendernya.
 */
import type { MetaDescriptor } from 'react-router';
import { SITE_ORIGIN } from '@/lib/site';

type RouteMatchLike = { id: string; loaderData: unknown } | undefined;

export type SeoArgs = {
	matches?: readonly RouteMatchLike[];
	location: { pathname: string };
};

export type SeoInput = {
	title: string;
	description: string;
	/** Jalur canonical bila berbeda dari alamat yang sedang dibuka. */
	path?: string;
	/** Gambar kartu sosial, jalur dari akar situs atau alamat lengkap. */
	image?: string;
	type?: 'website' | 'article';
	/** Menjauhkan halaman dari hasil pencarian. Bukan kontrol akses. */
	noindex?: boolean;
	jsonLd?: object | object[];
};

export const absoluteUrl = (origin: string, target: string): string => {
	if (/^https?:\/\//.test(target)) return target;

	return `${origin}${target.startsWith('/') ? target : `/${target}`}`;
};

export function seo({ location }: SeoArgs, input: SeoInput): MetaDescriptor[] {
	const canonical = absoluteUrl(SITE_ORIGIN, input.path ?? location.pathname);
	const imageUrl = input.image ? absoluteUrl(SITE_ORIGIN, input.image) : '';

	const tags: MetaDescriptor[] = [
		{ title: input.title },
		{ name: 'description', content: input.description },
		{ property: 'og:title', content: input.title },
		{ property: 'og:description', content: input.description },
		{ property: 'og:type', content: input.type ?? 'website' },
		{ property: 'og:url', content: canonical },
		{ tagName: 'link', rel: 'canonical', href: canonical },
		{ name: 'twitter:card', content: imageUrl ? 'summary_large_image' : 'summary' },
		{ name: 'twitter:title', content: input.title },
		{ name: 'twitter:description', content: input.description },
	];

	if (imageUrl) tags.push({ property: 'og:image', content: imageUrl }, { name: 'twitter:image', content: imageUrl });
	if (input.noindex) tags.push({ name: 'robots', content: 'noindex' });
	for (const block of [input.jsonLd ?? []].flat()) tags.push({ 'script:ld+json': block });

	return tags;
}
