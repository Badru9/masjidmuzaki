import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { requireAuth } from '@/lib/require-auth';
import { AgendaPage } from '@/components/agenda/agenda-page';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Agenda | Program Masjid Muzaki',
		description: 'Agenda peserta: langkah belajar berikutnya dan syarat level yang belum terpenuhi.',
		noindex: true,
	});
}

export function loader() {
	requireAuth('/login');
	return null;
}


export default function Agenda() {
	return <AgendaPage />;
}
