import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { DirectoryPage } from '@/components/directory/directory-page';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Direktori Usaha Jamaah | Program Masjid Muzaki',
		description: 'Daftar usaha jamaah yang sudah disetujui. Cari nama, produk, kategori, dan wilayah pelayanan.',
		noindex: true,
	});
}

export default function Directory() {
	return <DirectoryPage />;
}
