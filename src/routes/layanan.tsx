import { useParams } from 'react-router';
import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { getService, SERVICES } from '@/data/services';
import { ServicesList } from '@/components/layanan/services-list';
import { ServiceDetail } from '@/components/layanan/service-detail';

export function meta({ matches, location, params }: Route.MetaArgs) {
	const service = params.serviceId ? getService(params.serviceId) : undefined;
	if (service) {
		return seo({ matches, location }, {
			title: `${service.name} | Layanan Usaha Masjid Muzaki`,
			description: `${service.problem} ${service.scope.join(', ')}`,
			noindex: true,
		});
	}
	return seo({ matches, location }, {
		title: 'Layanan Usaha | Program Masjid Muzaki',
		description:
			'Sembilan layanan pendampingan usaha untuk peserta Program Masjid Muzaki: mulai berjualan, rumah digital, katalog, pemasaran, legalitas, keuangan, operasional, mentoring, dan kemitraan.',
		noindex: true,
	});
}

export default function Layanan() {
	const params = useParams();
	if (params.serviceId && getService(params.serviceId)) {
		return <ServiceDetail serviceId={params.serviceId} />;
	}
	return <ServicesList services={SERVICES} />;
}
