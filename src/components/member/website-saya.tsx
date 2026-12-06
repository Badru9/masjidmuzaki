import { Button } from '@/components/arc/button/button';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { Globe, ExternalLink, Copy, Loader2, AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { completeness } from '@/lib/business';

const statusLabel: Record<string, string> = {
	incomplete: 'Belum lengkap',
	ready: 'Siap diajukan',
	published: 'Terbit',
	suspended: 'Dinonaktifkan admin',
};
const pubLabel: Record<string, string> = {
	draft: 'Draft',
	submitted: 'Menunggu tinjauan',
	approved: 'Disetujui',
	rejected: 'Ditolak',
};
const pubCls: Record<string, string> = {
	draft: 's-idle',
	submitted: 's-review',
	approved: 's-live',
	rejected: 's-bad',
};

export function WebsiteSaya({ business, activeCount, onBusiness }: {
	business: RecordModel | null;
	activeCount: number;
	onBusiness: (b: RecordModel) => void;
}) {
	const [review, setReview] = useState<RecordModel | null>(null);
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState('');
	const [msgType, setMsgType] = useState<'info' | 'error' | 'success'>('info');
	const comp = completeness(business, activeCount);
	const ready = comp.pct === 100 && !!business?.slug && !!business?.whatsapp;

	useEffect(() => {
		if (!business) return;
		pb.collection('publication_reviews')
			.getFullList({ filter: pb.filter('business = {:id}', { id: business.id }), sort: '-submitted_at' })
			.then((r) => setReview(r[0] ?? null))
			.catch(() => {});
	}, [business]);

	function notify(msg: string, type: 'info' | 'error' | 'success' = 'info') {
		setMessage(msg);
		setMsgType(type);
	}

	async function submit() {
		if (!business || !ready) return;
		setBusy(true);
		setMessage('');
		try {
			await pb.collection('businesses').update(business.id, { publication_status: 'submitted' });
			const rec = await pb.collection('publication_reviews').create({
				owner: pb.authStore.record?.id,
				business: business.id,
				submitted_by: pb.authStore.record?.id,
				status: 'submitted',
				submitted_at: new Date().toISOString(),
			});
			setReview(rec);
			onBusiness({ ...business, publication_status: 'submitted' });
			notify('Pengajuan publikasi terkirim. Admin akan memeriksa website kamu.', 'success');
		} catch {
			notify('Gagal mengajukan. Coba lagi.', 'error');
		} finally {
			setBusy(false);
		}
	}

	return (
		<>
			<h1>Website Saya</h1>
			<p>Kelola rumah digital usahamu dan ajukan publikasi untuk diperiksa admin.</p>

			<div className="mm-panel">
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
					<div>
						<h2 style={{ marginBottom: 4 }}>{business?.name ?? 'Rumah digitalmu dimulai di sini.'}</h2>
						<p style={{ margin: 0 }}>{business ? `masjidmuzaki.com/usaha/${business.slug}` : 'Lengkapi profil untuk menerbitkan website usaha.'}</p>
					</div>
					{business && <span className={`mm-chip ${business.website_status === 'published' ? 'ok' : 'warn'}`}>{statusLabel[business.website_status] || 'Belum lengkap'}</span>}
				</div>
				<div style={{ marginTop: 14 }}>
					<strong>Status publikasi: </strong>
					<span className={`mm-ready-status ${pubCls[business?.publication_status || 'draft']}`}>{business ? pubLabel[business.publication_status] || 'Draft' : 'Draft'}</span>
				</div>
				{review?.admin_note && (
					<div className="mm-notice info" style={{ marginTop: 14 }}>
						<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>Catatan admin: {review.admin_note}</span></div>
					</div>
				)}
				<div className="mm-toolbar">
					{business && <Link className="mm-btn" to={'/usaha/' + business.slug}><Globe size={16} aria-hidden="true" /> Lihat website</Link>}
					{business && (
						<Button variant="secondary" onClick={async () => {
							try {
								await navigator.clipboard.writeText(`${window.location.origin}/usaha/${business.slug}`);
								notify('Link website berhasil disalin.', 'success');
							} catch {
								notify('Salin alamat website secara manual dari teks di atas.');
							}
						}}><Copy size={15} aria-hidden="true" /> Salin link</Button>
					)}
					<Link className="mm-btn ghost" to="/member/profil-usaha">Edit profil</Link>
					<Link className="mm-btn ghost" to="/member/katalog-produk">Edit katalog</Link>
				</div>
				{message && (
					<div className={`mm-notice ${msgType}`} role="status">
						<div className="mm-notice-row">
							{msgType === 'success' ? <CheckCircle2 size={18} aria-hidden="true" /> : <AlertCircle size={18} aria-hidden="true" />}
							<span>{message}</span>
						</div>
					</div>
				)}
			</div>

			<div className="mm-panel">
				<h2>Kesiapan Komponen</h2>
				<div className="mm-bar" style={{ marginBottom: 14 }}><span style={{ width: `${comp.pct}%` }} /></div>
				<p>Kelengkapan: <strong>{comp.pct}%</strong></p>
				{comp.checks.map((c) => (
					<div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', fontSize: 14, color: 'var(--text-secondary)' }}>
						{c.ok
							? <CheckCircle2 size={16} style={{ color: 'var(--success)', flexShrink: 0 }} aria-hidden="true" />
							: <AlertCircle size={16} style={{ color: 'var(--warning)', flexShrink: 0 }} aria-hidden="true" />}
						<span>{c.label}{c.ok ? '' : ` (belum)`}</span>
					</div>
				))}
				{comp.missing.length > 0 && (
					<div className="mm-notice warn" style={{ marginTop: 12 }}>
						<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>Belum lengkap: {comp.missing.join(', ')}.</span></div>
					</div>
				)}
			</div>

			<div className="mm-panel">
				<h2>Publikasi Website</h2>
				{business?.website_status === 'published' ? (
					<div className="mm-notice success">
						<div className="mm-notice-row"><CheckCircle2 size={18} aria-hidden="true" /><span>Website kamu sudah terbit dan dapat diakses publik. Perubahan profil biasa langsung tersimpan. Perubahan nama usaha, slug, atau WhatsApp akan ditandai untuk pemeriksaan ulang oleh admin.</span></div>
					</div>
				) : business?.publication_status === 'submitted' ? (
					<div className="mm-notice info">
						<div className="mm-notice-row"><Loader2 size={18} className="animate-spin" aria-hidden="true" /><span>Pengajuan sedang ditinjau admin. Tunggu hasil pemeriksaan.</span></div>
					</div>
				) : (
					<>
						<p>Ajukan website kamu untuk diperiksa admin. Pastikan checklist di atas lengkap (100%).</p>
						<Button className="ax-teal" disabled={!ready || busy} onClick={submit}>
							{busy ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Mengirim…</> : <><Send size={16} aria-hidden="true" /> Ajukan Publikasi</>}
						</Button>
						{!ready && <div className="mm-notice warn" style={{ marginTop: 12 }}><div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>Lengkapi seluruh checklist (100%) sebelum mengajukan publikasi.</span></div></div>}
					</>
				)}
			</div>
		</>
	);
}
