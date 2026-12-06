import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { Home } from '@/components/home-page';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Masjid Muzaki: training AI for Business dan program usaha jamaah',
		description: 'Program pemberdayaan ekonomi jamaah. Ikuti training exclusive AI for Business di Aula Masjid Sejuta Pemuda.',
		image: '/og-seminar.png',
	});
}

export default function HomeRoute() {
	return <Home />;
}
