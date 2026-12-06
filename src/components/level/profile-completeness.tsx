import type { RecordModel } from 'pocketbase';
import { Link } from 'react-router';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { profileCompleteness } from '@/lib/level';

export function ProfileCompleteness({ user, business, compact }: {
	user: RecordModel | null;
	business: RecordModel | null;
	compact?: boolean;
}) {
	if (!user) return null;
	const { pct, missing } = profileCompleteness(user, business);
	const verified = !!user.verified;
	const ok = pct >= 80 && verified;

	return (
		<div className="mm-panel mm-panel-tight">
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
				<div>
					<h2 style={{ margin: 0 }}>Kelengkapan Profil</h2>
					<small style={{ color: 'var(--text-muted)', fontSize: 13 }}>{ok ? 'Profil siap, Level 1 terbuka' : 'Lengkapi profil hingga 80% & verifikasi email untuk membuka Level 1'}</small>
				</div>
				<div className="mm-level-pct" style={{ minWidth: 120 }}>
					<strong>{pct}%</strong>
					<div className="mm-bar" style={{ marginTop: 6 }}><span style={{ width: `${pct}%` }} /></div>
				</div>
			</div>
			{!verified && (
				<div className="mm-notice warn" style={{ marginTop: 12, marginBottom: 0 }}><div className="mm-notice-row"><AlertCircle size={16} aria-hidden="true" /><span>Email belum terverifikasi. Cek email Anda untuk tautan verifikasi.</span></div></div>
			)}
			{!compact && missing.length > 0 && (
				<ul className="mm-req-list" style={{ marginTop: 14 }}>
					{missing.map((m) => (
						<li key={m.label} className="todo">
							<span className="mm-req-icon"><AlertCircle size={16} aria-hidden="true" /></span>
							<div className="mm-req-body">
								<strong>{m.label}</strong>
								<span className="mm-req-help">{m.action}</span>
							</div>
						</li>
					))}
				</ul>
			)}
			{missing.length > 0 && (
				<Link className="mm-textlink" to="/member/pengaturan" style={{ marginTop: 12 }}>Lengkapi profil <ArrowRight size={14} aria-hidden="true" /></Link>
			)}
		</div>
	);
}
