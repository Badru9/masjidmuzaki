import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { requireAuth } from '@/lib/require-auth';
import { Workspace } from '@/components/member/workspace';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Area Peserta | Program Masjid Muzaki',
		description: 'Kelola profil usaha, katalog produk, website dan progres pembelajaran peserta.',
		noindex: true,
	});
}

export function loader() {
	requireAuth('/login');
	return null;
}


export default function Member() {
	return <Workspace />;
}
