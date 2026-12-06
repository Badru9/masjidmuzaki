import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { Page } from '@/components/page';
import { ForgotForm } from '@/components/auth/auth-forms';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Lupa Kata Sandi | Program Masjid Muzaki',
		description: 'Minta tautan pemulihan kata sandi akun peserta Program Masjid Muzaki.',
		noindex: true,
	});
}

export default function LupaPassword() {
	return (
		<Page size="form">
			<ForgotForm />
		</Page>
	);
}
