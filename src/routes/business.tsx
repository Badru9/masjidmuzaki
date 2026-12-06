import { useParams } from 'react-router';
import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { BusinessClient } from '@/components/business/public-business';

export function meta({ matches, location, params }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: `${params.slug} | Usaha Jamaah Masjid Muzaki`,
		description: 'Website usaha jamaah Masjid Muzaki.',
	});
}

export default function Business() {
	const params = useParams();
	// Tanpa server, profil dan produk diambil BusinessClient langsung dari PocketBase.
	return <BusinessClient key={params.slug} slug={params.slug!} serverProfile={null} serverProducts={[]} />;
}
