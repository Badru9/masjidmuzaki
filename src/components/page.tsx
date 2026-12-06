import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';

/** Pembungkus halaman bergaya Arc. `size`: form (480px), narrow (760px), atau lebar. */
export function Page({ children, size }: { children: ReactNode; size?: 'form' | 'narrow' }) {
	return <main className={`arc ax-page${size ? ` ${size}` : ''}`} data-accent="blue">{children}</main>;
}

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
	return (
		<header className="ax-head">
			<h1>{title}</h1>
			{children && <p>{children}</p>}
		</header>
	);
}

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
	return <Link className="ax-back" to={to}><ArrowLeft aria-hidden="true" size={16} strokeWidth={1.75} />{children}</Link>;
}
