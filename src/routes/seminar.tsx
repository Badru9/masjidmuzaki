import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { SeminarLanding } from '@/components/seminar/landing';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'AI for Business: training exclusive Masjid Muzaki',
		description: 'Training exclusive AI for Business bersama Mang Tab di Aula Masjid Sejuta Pemuda. Jadwal menyusul, daftar lewat WhatsApp.',
		path: '/seminar',
		image: '/og-seminar.png',
	});
}

export default function Seminar() {
	return <SeminarLanding />;
}
