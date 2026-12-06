import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { requireAuth } from '@/lib/require-auth';
import { LevelPage } from '@/components/level/level-page';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Naik Level | Program Masjid Muzaki',
		description: 'Pusat perjalanan level peserta: level saat ini, progres, syarat, bukti praktik, dan pengajuan verifikasi naik level.',
		noindex: true,
	});
}

export function loader() {
	requireAuth('/login');
	return null;
}


export default function Level() {
	return <LevelPage />;
}
