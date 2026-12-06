import { useParams } from 'react-router';
import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { EventsList } from '@/components/event/events-list';
import { EventDetail } from '@/components/event/event-detail';

export function meta({ matches, location, params }: Route.MetaArgs) {
	if (params.slug) {
		return seo({ matches, location }, {
			title: 'Event | Program Masjid Muzaki',
			description: 'Detail event praktik Program Masjid Muzaki: jadwal, lokasi, mentor, dan pendaftaran.',
			noindex: true,
		});
	}
	return seo({ matches, location }, {
		title: 'Event Praktik | Program Masjid Muzaki',
		description: 'Event praktik bersama mentor dan jamaah: Mabit Cuan, Klinik Mulai Jual, Workshop Marketplace, Bedah Usaha, Bazar, Wisuda, dan lainnya.',
	});
}

export default function Event() {
	const params = useParams();
	if (params.slug) return <EventDetail slug={params.slug} />;
	return <EventsList />;
}
