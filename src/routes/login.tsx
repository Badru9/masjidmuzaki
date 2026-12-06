import { redirect } from 'react-router';
import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { Page } from '@/components/page';
import pb from '@/lib/pocketbase-client';
import { LoginForm } from '@/components/auth/auth-forms';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Masuk | Program Masjid Muzaki',
		description: 'Masuk ke area peserta untuk menyimpan progres belajar dan mengelola usaha.',
		noindex: true,
	});
}

export function loader() {
	if (pb.authStore.isValid && pb.authStore.record) throw redirect('/member');
	return null;
}


export default function Login() {
	return (
		<Page size="form">
			<LoginForm />
		</Page>
	);
}
