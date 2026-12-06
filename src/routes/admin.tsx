import { redirect } from 'react-router';
import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import pb from '@/lib/pocketbase-client';
import { AdminShell } from '@/components/admin/admin-shell';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Panel Admin | Program Masjid Muzaki',
		description: 'Dashboard admin untuk mengelola peserta, usaha, dan publikasi website.',
		noindex: true,
	});
}

export function loader() {
	const rec = pb.authStore.record;
	if (!pb.authStore.isValid || !rec) throw redirect('/login');
	if (rec.role !== 'admin') throw redirect('/member');
	return null;
}


export default function Admin() {
	return <AdminShell />;
}
