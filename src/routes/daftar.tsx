import { redirect } from 'react-router';
import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { Page } from '@/components/page';
import pb from '@/lib/pocketbase-client';
import { AccountForm } from '@/components/auth/account-form';
import { PageHead } from '@/components/page';
import { whatsappUrl } from '@/data/seminar';
import { PUBLIC_SIGNUP_OPEN } from '@/lib/site';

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
	if (!PUBLIC_SIGNUP_OPEN) {
		return (
			<Page size="form">
				<PageHead title="Pendaftaran lewat WhatsApp">Untuk saat ini pendaftaran peserta dilakukan lewat admin di WhatsApp. Setelah terdaftar, akun Anda dibuatkan oleh admin.</PageHead>
				<a className="ax-link-button primary" href={whatsappUrl} target="_blank" rel="noreferrer">Daftar lewat WhatsApp</a>
			</Page>
		);
	}

	return (
		<Page size="form">
			<AccountForm />
		</Page>
	);
}
