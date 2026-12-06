import { Button } from '@/components/arc/button/button';
import { useEffect, useState } from 'react';
import type { RecordModel } from 'pocketbase';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { normalizeWa, validSlug } from '@/lib/business';

const models: [string, string][] = [
	['own_product', 'Produk sendiri'],
	['reseller', 'Reseller'],
	['dropship', 'Dropship'],
	['service', 'Jasa'],
	['affiliate', 'Affiliate'],
];

const urlFields = ['instagram', 'tiktok', 'shopee_url', 'google', 'social'];

export function BusinessForm({ business, onSaved }: { business: RecordModel | null; onSaved: (b: RecordModel) => void }) {
	const [message, setMessage] = useState('');
	const [msgType, setMsgType] = useState<'info' | 'error' | 'success'>('info');
	const [busy, setBusy] = useState(false);
	const [dirty, setDirty] = useState(false);

	useEffect(() => {
		const h = (e: BeforeUnloadEvent) => {
			if (dirty) { e.preventDefault(); e.returnValue = ''; }
		};
		window.addEventListener('beforeunload', h);
		return () => window.removeEventListener('beforeunload', h);
	}, [dirty]);

	function input(key: string, label: string, opts: { type?: string; required?: boolean; hint?: string; placeholder?: string } = {}) {
		return (
			<label className="mm-field" key={key}>
				<span>{label}</span>
				<input
					className="mm-input"
					name={key}
					defaultValue={business?.[key] ?? ''}
					required={opts.required}
					pattern={key === 'slug' ? '[a-z0-9-]+' : undefined}
					type={key === 'email' ? 'email' : urlFields.includes(key) ? 'url' : opts.type || 'text'}
					placeholder={opts.placeholder}
				/>
				{opts.hint && <span className="mm-hint">{opts.hint}</span>}
			</label>
		);
	}

	return (
		<form
			className="mm-panel"
			onChange={() => setDirty(true)}
			onSubmit={async (e) => {
				e.preventDefault();
				setBusy(true);
				setMessage('');
				const f = new FormData(e.currentTarget);
				const slug = String(f.get('slug') || '').toLowerCase();
				if (!validSlug(slug)) {
					setMsgType('error');
					setMessage('Slug hanya boleh huruf kecil, angka, dan tanda hubung, serta tidak memakai kata terlarang.');
					setBusy(false);
					return;
				}
				f.set('slug', slug);
				f.set('whatsapp', normalizeWa(String(f.get('whatsapp') || '')));
				try {
					const fd = new FormData();
					fd.append('business_model', String(f.get('business_model') || 'own_product'));
					fd.append('google_status', String(f.get('google_status') || 'belum_dimulai'));
					for (const key of ['google_name', 'public_address', 'verification_note', 'category']) fd.append(key, String(f.get(key) || ''));
					const maps = String(f.get('maps_url') || '');
					if (maps) fd.append('maps_url', maps);
					for (const key of ['consent_whatsapp', 'consent_maps', 'consent_address', 'consent_directory', 'first_offer', 'first_sale']) {
						fd.append(key, f.get(key) ? 'true' : 'false');
					}
					for (const key of ['ownerName', 'name', 'description', 'whatsapp', 'address', 'city', 'province', 'service_area', 'mainProduct', 'target', 'hours', 'email', 'instagram', 'tiktok', 'shopee_url', 'google', 'social', 'slug']) {
						fd.append(key, String(f.get(key) || ''));
					}
					const logo = f.get('logo') as File | null;
					if (logo && logo.size > 0) fd.append('logo', logo);
					const cover = f.get('cover') as File | null;
					if (cover && cover.size > 0) fd.append('cover', cover);
					fd.append('owner', pb.authStore.record?.id || '');
					const result = business
						? await pb.collection('businesses').update(business.id, fd)
						: await pb.collection('businesses').create(fd);
					onSaved(result);
					setDirty(false);
					setMsgType('success');
					setMessage('Profil usaha berhasil disimpan.');
				} catch {
					setMsgType('error');
					setMessage('Gagal menyimpan. Slug mungkin sudah dipakai. Coba slug lain.');
				} finally {
					setBusy(false);
				}
			}}
		>
			<h2>Profil Usaha</h2>
			<p>Informasi ini tampil di website publik usahamu. Jangan masukkan data pribadi yang tidak ingin dibagikan.</p>

			<div className="mm-section-title">1. Identitas Usaha</div>
			<label className="mm-field" style={{ marginBottom: 16 }}><span>Model usaha</span>
				<select className="mm-select" name="business_model" defaultValue={business?.business_model || 'own_product'}>
					{models.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
				</select>
			</label>
			<div className="mm-field-grid">
				{input('name', 'Nama usaha', { required: true, placeholder: 'Dapur Umi' })}
				{input('ownerName', 'Nama pemilik', { placeholder: 'Ahmad Suryana' })}
			</div>

			<div className="mm-section-title">2. Deskripsi dan Kategori</div>
			<label className="mm-field" style={{ marginBottom: 16 }}><span>Deskripsi usaha</span>
				<textarea className="mm-input" name="description" defaultValue={business?.description ?? ''} placeholder="Camilan sehat buatan rumah untuk keluarga." />
			</label>
			<div className="mm-field-grid">
				{input('category', 'Kategori', { placeholder: 'Makanan & Minuman' })}
				{input('mainProduct', 'Produk utama', { placeholder: 'Keripik pisang 100gr' })}
				{input('target', 'Target pembeli', { placeholder: 'Ibu muda di sekitar masjid' })}
				{input('hours', 'Jam operasional', { placeholder: '08.00–20.00' })}
			</div>

			<div className="mm-section-title">3. Wilayah Layanan</div>
			<div className="mm-field-grid">
				{input('service_area', 'Wilayah layanan', { placeholder: 'Kecamatan Sukamaju dan sekitarnya' })}
				{input('address', 'Alamat', { placeholder: 'Jl. Melati No. 12' })}
				{input('city', 'Kota', { placeholder: 'Bandung' })}
				{input('province', 'Provinsi', { placeholder: 'Jawa Barat' })}
			</div>

			<div className="mm-section-title">4. Kontak dan WhatsApp</div>
			<div className="mm-field-grid">
				{input('whatsapp', 'WhatsApp', { placeholder: '6281234567890', hint: 'Format internasional tanpa tanda +' })}
				{input('email', 'Email usaha', { type: 'email', placeholder: 'usaha@email.com' })}
			</div>

			<div className="mm-section-title">5. Google Maps</div>
			<div className="mm-notice info" style={{ marginBottom: 14 }}>
				<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>Jangan mengisi alamat palsu. Maps hanya tampil publik setelah status aktif dan Anda menyetujui.</span></div>
			</div>
			<div className="mm-field-grid">
				{input('google_name', 'Nama usaha di Google', { placeholder: 'Dapur Umi' })}
				<label className="mm-field"><span>Status Google Business Profile</span>
					<select className="mm-select" name="google_status" defaultValue={business?.google_status || 'belum_dimulai'}>
						<option value="belum_dimulai">Belum dimulai</option>
						<option value="disiapkan">Disiapkan</option>
						<option value="diajukan">Diajukan</option>
						<option value="menunggu_verifikasi">Menunggu verifikasi</option>
						<option value="aktif">Aktif</option>
						<option value="belum_memenuhi_syarat">Belum memenuhi syarat</option>
					</select>
				</label>
				{input('maps_url', 'URL Maps', { type: 'url', placeholder: 'https://maps.google.com/…' })}
				{input('public_address', 'Alamat publik opsional', { placeholder: 'Hanya jika ingin ditampilkan' })}
			</div>
			<label className="mm-field" style={{ marginTop: 16 }}><span>Catatan verifikasi</span>
				<textarea className="mm-input" name="verification_note" defaultValue={business?.verification_note ?? ''} />
			</label>

			<div className="mm-section-title">6. Media Sosial dan Marketplace</div>
			<div className="mm-field-grid">
				{input('instagram', 'Link Instagram', { type: 'url', placeholder: 'https://instagram.com/…' })}
				{input('tiktok', 'Link TikTok', { type: 'url', placeholder: 'https://tiktok.com/…' })}
				{input('shopee_url', 'Link Shopee', { type: 'url', placeholder: 'https://shopee.co.id/…' })}
				{input('social', 'Media sosial lain', { type: 'url', placeholder: 'https://…' })}
			</div>

			<div className="mm-section-title">7. Logo dan Sampul</div>
			<div className="mm-field-grid">
				<label className="mm-field"><span>Logo (max 2MB, JPG/PNG/WebP)</span>
					<input className="mm-input" type="file" name="logo" accept="image/jpeg,image/png,image/webp" />
				</label>
				<label className="mm-field"><span>Cover (max 5MB, JPG/PNG/WebP)</span>
					<input className="mm-input" type="file" name="cover" accept="image/jpeg,image/png,image/webp" />
				</label>
			</div>
			{business?.logo && (
				<p style={{ marginTop: 10 }}>Logo saat ini: <img src={pb.files.getURL(business, business.logo)} alt="Logo usaha saat ini" style={{ height: 40, verticalAlign: 'middle', borderRadius: 6 }} /></p>
			)}

			<div className="mm-section-title">8. Persetujuan Publikasi Data</div>
			<fieldset className="mm-fieldset">
				<legend>Pilih data yang boleh tampil publik</legend>
				<label className="mm-check"><input type="checkbox" name="consent_whatsapp" defaultChecked={!!business?.consent_whatsapp} /> WhatsApp</label>
				<label className="mm-check"><input type="checkbox" name="consent_maps" defaultChecked={!!business?.consent_maps} /> Maps</label>
				<label className="mm-check"><input type="checkbox" name="consent_address" defaultChecked={!!business?.consent_address} /> Alamat publik</label>
				<label className="mm-check"><input type="checkbox" name="consent_directory" defaultChecked={!!business?.consent_directory} /> Direktori</label>
				<label className="mm-check"><input type="checkbox" name="first_offer" defaultChecked={!!business?.first_offer} /> Penawaran pertama</label>
				<label className="mm-check"><input type="checkbox" name="first_sale" defaultChecked={!!business?.first_sale} /> Transaksi pertama</label>
			</fieldset>

			{input('slug', 'Slug website', { required: true, hint: `Alamat: masjidmuzaki.com/usaha/${business?.slug || '[slug]'}` })}

			{dirty && <span className="mm-dirty">Ada perubahan belum disimpan</span>}
			<div className="mm-toolbar">
				<Button className="ax-teal" type="submit" disabled={busy}>
					{busy ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Menyimpan…</> : 'Simpan profil usaha'}
				</Button>
			</div>
			{message && (
				<div className={`mm-notice ${msgType}`} role="status">
					<div className="mm-notice-row">
						{msgType === 'success' ? <CheckCircle2 size={18} aria-hidden="true" /> : <AlertCircle size={18} aria-hidden="true" />}
						<span>{message}</span>
					</div>
				</div>
			)}
		</form>
	);
}
