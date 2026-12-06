import { useEffect } from 'react';
import { useLocation, useMatches, useParams, type MetaDescriptor } from 'react-router';
import type { Route } from '@/lib/route-types';

type MetaFn = (args: Route.MetaArgs) => MetaDescriptor[];

/**
 * Merender tag head dari `meta` rute yang aktif. React 19 memindahkan title,
 * meta, dan link ke `<head>`. Tag yang ditulis saat build (data-static) dibuang
 * setelah ini tampil, supaya tidak ada duplikat.
 */
export function RouteMeta() {
	const location = useLocation();
	const params = useParams();
	const matches = useMatches();
	const meta = [...matches].reverse().map((m) => (m.handle as { meta?: MetaFn } | undefined)?.meta).find(Boolean);
	const tags = meta ? meta({ matches: matches.map((m) => ({ id: m.id, loaderData: (m as { loaderData?: unknown }).loaderData })), location, params }) : [];

	useEffect(() => {
		document.head.querySelectorAll('[data-static]').forEach((node) => node.remove());
	}, [location.pathname]);

	return (
		<>
			{tags.map((tag, i) => {
				if ('title' in tag) return <title key={i}>{String(tag.title)}</title>;
				if ('script:ld+json' in tag) return <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(tag['script:ld+json']).replaceAll('<', '\\u003c') }} />;
				if ('tagName' in tag && tag.tagName === 'link') return <link key={i} rel={String(tag.rel)} href={String(tag.href)} />;
				if ('property' in tag) return <meta key={i} property={String(tag.property)} content={String(tag.content)} />;
				if ('name' in tag) return <meta key={i} name={String(tag.name)} content={String(tag.content)} />;
				return null;
			})}
		</>
	);
}
