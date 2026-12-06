import { useSearchParams } from 'react-router';
import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { Page } from '@/components/page';
import { ResetPasswordForm } from '@/components/auth/auth-forms';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Buat Kata Sandi Baru | Masjid Muzaki',
		description: 'Buat kata sandi baru untuk akun peserta Program Masjid Muzaki.',
		noindex: true,
	});
}

export default function AturUlangSandi() {
	const [params] = useSearchParams();

	return (
		<Page size="form">
			<ResetPasswordForm token={params.get('token') ?? ''} />
		</Page>
	);
}
