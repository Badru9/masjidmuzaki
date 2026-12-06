import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { ContactPage } from '@/components/hubungi/contact-page';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Hubungi Tim Masjid Muzaki | Bantuan & Kemitraan',
		description:
			'Hubungi tim Masjid Muzaki untuk bantuan, kendala, atau kerja sama. Kirim tiket bantuan dan kemitraan, lihat kontak resmi, alamat, WhatsApp, email, dan jam layanan.',
	});
}

export default function Hubungi() {
	return <ContactPage />;
}
