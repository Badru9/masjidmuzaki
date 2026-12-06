import { Link } from 'react-router';
import { Clock, Tag } from 'lucide-react';
import { Badge } from '@/components/arc/badge/badge';
import { Page, PageHead } from '@/components/page';
import type { ServiceDef, ServiceStatus } from '@/data/services';
import { SERVICE_STATUS_LABEL } from '@/data/services';

const STATUS_TONE: Record<ServiceStatus, 'success' | 'warning' | 'info'> = {
	active: 'success',
	coming_soon: 'warning',
	interest: 'info',
};

export function ServicesList({ services }: { services: ServiceDef[] }) {
	return (
		<Page>
			<PageHead title="Layanan usaha">
				Sembilan layanan yang menemani perjalanan Anda dari jamaah menjadi seller berdampak. Lima layanan aktif saat pilot, layanan lainnya segera hadir atau menerima pendaftaran minat.
			</PageHead>
			<ul className="ax-grid">
				{services.map((s) => (
					<li key={s.id}>
						<Link className="ax-card" to={`/layanan/${s.id}`}>
							<div className="ax-row">
								<span className="ax-muted">{s.category}</span>
								<Badge tone={STATUS_TONE[s.status]}>{SERVICE_STATUS_LABEL[s.status]}</Badge>
							</div>
							<h2 className="ax-card-title">{s.name}</h2>
							<p className="ax-muted">{s.problem}</p>
							<ul className="ax-facts">
								<li><Tag aria-hidden="true" size={18} strokeWidth={1.75} />{s.targetLevel}</li>
								<li><Clock aria-hidden="true" size={18} strokeWidth={1.75} />{s.estimate}</li>
							</ul>
						</Link>
					</li>
				))}
			</ul>
		</Page>
	);
}
