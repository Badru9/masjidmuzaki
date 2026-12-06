import { Button } from '@/components/arc/button/button';
import { useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { Loader2, AlertCircle } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { validSlug } from '@/lib/business';

const models: [string, string][] = [
	['own_product', 'Produk sendiri'],
	['reseller', 'Reseller'],
	['dropship', 'Dropship'],
	['service', 'Jasa'],
	['affiliate', 'Affiliate'],
];

export function Onboarding({ user, onDone }: { user: RecordModel; onDone: (b: RecordModel) => void }) {
	const [form, setForm] = useState({
		name: user.name || '',
		phone: user.phone || '',
		mosque_or_community: user.mosque_or_community || '',
		business_model: 'own_product',
		businessName: '',
		mainProduct: '',
		target: '',
		service_area: '',
		slug: '',
	});
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState('');
	const set = (k: string, v: string) => setForm((s) => ({ ...s, [k]: v }));
	const slugOk = validSlug(form.slug);

	return (
		<div className="mm-panel">
			<h1>Lengkapi Data Awal Usahamu</h1>
			<p>Isi sekali, lanjutkan kapan saja. Data ini menjadi awal rumah digital usahamu.</p>
			<form
				onSubmit={async (e) => {
					e.preventDefault();
					if (!slugOk) {
						setMessage('Slug hanya boleh huruf kecil, angka, dan tanda hubung, serta tidak memakai kata terlarang.');
						return;
					}
					setBusy(true);
					setMessage('');
					try {
						await pb.collection('users').update(user.id, {
							name: form.name,
							phone: form.phone,
							mosque_or_community: user.mosque_or_community ? undefined : form.mosque_or_community,
						});
						const b = await pb.collection('businesses').create({
							owner: user.id,
							name: form.businessName,
							mainProduct: form.mainProduct,
							target: form.target,
							service_area: form.service_area,
							slug: form.slug,
							business_model: form.business_model,
							website_status: 'incomplete',
							publication_status: 'draft',
						});
						onDone(b);
					} catch {
						setMessage('Gagal menyimpan. Slug mungkin sudah dipakai. Coba slug lain.');
					} finally {
						setBusy(false);
					}
				}}
			>
				<div className="mm-section-title">Langkah 1, Data Peserta</div>
				<div className="mm-field-grid">
					<label className="mm-field"><span>Nama lengkap</span>
						<input className="mm-input" value={form.name} onChange={(e) => set('name', e.target.value)} required />
					</label>
					<label className="mm-field"><span>Nomor WhatsApp</span>
						<input className="mm-input" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="6281234567890" />
						<span className="mm-hint">Format internasional tanpa tanda +</span>
					</label>
					<label className="mm-field"><span>Masjid atau komunitas</span>
						<input className="mm-input" value={form.mosque_or_community} onChange={(e) => set('mosque_or_community', e.target.value)} />
					</label>
				</div>

				<div className="mm-section-title">Langkah 2, Posisi Seller</div>
				<label className="mm-field"><span>Model usaha</span>
					<select className="mm-select" value={form.business_model} onChange={(e) => set('business_model', e.target.value)}>
						{models.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
					</select>
				</label>

				<div className="mm-section-title">Langkah 3, Identitas Usaha</div>
				<div className="mm-field-grid">
					<label className="mm-field"><span>Nama usaha sementara</span>
						<input className="mm-input" value={form.businessName} onChange={(e) => set('businessName', e.target.value)} required />
					</label>
					<label className="mm-field"><span>Produk utama</span>
						<input className="mm-input" value={form.mainProduct} onChange={(e) => set('mainProduct', e.target.value)} />
					</label>
					<label className="mm-field"><span>Target pembeli</span>
						<input className="mm-input" value={form.target} onChange={(e) => set('target', e.target.value)} />
					</label>
					<label className="mm-field"><span>Wilayah layanan</span>
						<input className="mm-input" value={form.service_area} onChange={(e) => set('service_area', e.target.value)} />
					</label>
				</div>

				<div className="mm-section-title">Langkah 4, Alamat Website</div>
				<label className="mm-field"><span>Slug website</span>
					<input className="mm-input" value={form.slug} onChange={(e) => set('slug', e.target.value.toLowerCase())} pattern="[a-z0-9-]+" required />
					<span className="mm-hint">Alamat website: masjidmuzaki.com/usaha/{form.slug || '[slug]'}</span>
				</label>

				{message && (
					<div className="mm-notice error">
						<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>{message}</span></div>
					</div>
				)}
				<div className="mm-toolbar">
					<Button className="ax-teal" type="submit" disabled={busy || !slugOk}>
						{busy ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Menyimpan…</> : 'Simpan & mulai'}
					</Button>
				</div>
			</form>
			<p>Boleh simpan sebagai draft dan lanjutkan nanti. Setelah siap, mulai <Link className="mm-textlink" to="/belajar/fundamental-seller">Modul Fundamental Seller →</Link></p>
		</div>
	);
}
