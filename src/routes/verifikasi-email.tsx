import { useSearchParams } from 'react-router';
import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { Page } from '@/components/page';
import { VerifyEmail } from '@/components/auth/auth-forms';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Verifikasi Email | Masjid Muzaki',
		description: 'Verifikasi alamat email akun peserta Program Masjid Muzaki.',
		noindex: true,
	});
}

export default function VerifikasiEmail() {
	const [params] = useSearchParams();

	return (
		<Page size="form">
			<VerifyEmail token={params.get('token') ?? ''} />
		</Page>
	);
}
