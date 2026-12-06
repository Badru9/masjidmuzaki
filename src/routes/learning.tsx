import { useParams } from 'react-router';
import type { Route } from '@/lib/route-types';
import { seo } from '@/lib/seo';
import { modules } from '@/data/modules';
import { ModuleList } from '@/components/learning/module-list';
import { ModuleDetail } from '@/components/learning/module-detail';
import { LessonDetail } from '@/components/learning/lesson-detail';

export function meta({ matches, location, params }: Route.MetaArgs) {
	const m = modules.find((x) => x.slug === params.module);
	const title = m && params.lesson
		? (m.lessons.find((l) => l.slug === params.lesson)?.title ?? 'Tugas akhir') + ' | ' + m.title
		: m ? m.title + ' | Program Masjid Muzaki'
		: 'Materi Belajar | Program Masjid Muzaki';
	const description = m?.goal ?? 'Enam modul praktik seller: fondasi usaha, legalitas, finance, operasional, pemasaran, dan sistem.';
	return seo({ matches, location }, { title, description });
}

export default function Learning() {
	const params = useParams();
	if (!params.module) return <ModuleList />;
	if (!params.lesson) return <ModuleDetail moduleSlug={params.module} />;
	return <LessonDetail moduleSlug={params.module} lessonSlug={params.lesson} />;
}
