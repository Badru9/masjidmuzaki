import { redirect } from 'react-router';
import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { Page } from '@/components/page';
import pb from '@/lib/pocketbase-client';
import { AccountForm } from '@/components/auth/account-form';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Buat Akun Peserta | Masjid Muzaki',
		description: 'Buat akun peserta Program Masjid Muzaki untuk materi belajar dan rumah digital usaha.',
		noindex: true,
	});
}

export function loader() {
	if (pb.authStore.isValid && pb.authStore.record) throw redirect('/member');
	return null;
}

export default function Daftar() {
	return (
		<Page size="form">
			<AccountForm />
		</Page>
	);
}
