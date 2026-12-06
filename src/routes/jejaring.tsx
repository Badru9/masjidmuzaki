import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { NetworkPage } from '@/components/jejaring/network-page';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Jejaring Masjid Muzaki | Masjid Mitra Terverifikasi',
		description:
			'Daftar masjid mitra Program Masjid Muzaki yang sudah terverifikasi. Hanya masjid terverifikasi yang tampil publik.',
		noindex: true,
	});
}

export default function Jejaring() {
	return <NetworkPage />;
}
