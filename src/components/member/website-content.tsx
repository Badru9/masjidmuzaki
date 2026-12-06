import { Button } from '@/components/arc/button/button';
import { useState } from 'react';
import type { RecordModel } from 'pocketbase';
import { Loader2, AlertCircle, CheckCircle2, Plus, Trash2, ExternalLink, Smartphone, Monitor } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';

type Adv = { title: string; desc: string };
type FaqItem = { q: string; a: string };
type Testi = { name: string; text: string; rating: number };

const PRESET_COLORS = ['#B45309', '#0F766E', '#1E40AF', '#9D174D', '#7C2D12', '#064F8C', '#15803D', '#9333EA'];

function parseArr<T>(v: unknown, fallback: T[]): T[] {
	if (Array.isArray(v)) return v as T[];
	if (typeof v === 'string' && v.trim()) {
		try { const p = JSON.parse(v); if (Array.isArray(p)) return p as T[]; } catch { /* ignore */ }
	}
	return fallback;
}

export function WebsiteContent({ business, onSaved }: { business: RecordModel | null; onSaved: (b: RecordModel) => void }) {
	const [heroTitle, setHeroTitle] = useState(business?.hero_title || '');
	const [heroDesc, setHeroDesc] = useState(business?.hero_description || '');
	const [heroImage, setHeroImage] = useState(business?.hero_image || '');
	const [logoUrl, setLogoUrl] = useState(business?.logo_url || '');
	const [color, setColor] = useState(business?.primary_color || '#B45309');
	const [about, setAbout] = useState(business?.about || '');
	const [adv, setAdv] = useState<Adv[]>(parseArr<Adv>(business?.advantages, [{ title: '', desc: '' }]).slice(0, 4));
	const [faq, setFaq] = useState<FaqItem[]>(parseArr<FaqItem>(business?.faq, []));
	const [testi, setTesti] = useState<Testi[]>(parseArr<Testi>(business?.testimonials, []));
	const [facebook, setFacebook] = useState(business?.facebook || '');
	const [youtube, setYoutube] = useState(business?.youtube || '');
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState('');
	const [msgType, setMsgType] = useState<'info' | 'error' | 'success'>('info');
	const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

	if (!business) {
		return (
			<>
				<h1>Konten Website</h1>
				<div className="mm-notice warn"><div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>Lengkapi profil usaha terlebih dahulu sebelum mengatur konten website.</span></div></div>
			</>
		);
	}

	function notify(msg: string, type: 'info' | 'error' | 'success' = 'info') { setMessage(msg); setMsgType(type); }

	function setAdvField(i: number, field: keyof Adv, val: string) {
		setAdv((prev) => prev.map((a, idx) => idx === i ? { ...a, [field]: val } : a));
	}
	function setFaqField(i: number, field: keyof FaqItem, val: string) {
		setFaq((prev) => prev.map((a, idx) => idx === i ? { ...a, [field]: val } : a));
	}
	function setTestiField(i: number, field: keyof Testi, val: string | number) {
		setTesti((prev) => prev.map((a, idx) => idx === i ? { ...a, [field]: val } : a));
	}

	async function save() {
		setBusy(true); setMessage('');
		try {
			const cleanAdv = adv.filter((a) => a.title.trim() || a.desc.trim()).slice(0, 4);
			const cleanFaq = faq.filter((f) => f.q.trim() && f.a.trim());
			const cleanTesti = testi.filter((t) => t.name.trim() && t.text.trim());
			const r = await pb.collection('businesses').update(business!.id, {
				hero_title: heroTitle,
				hero_description: heroDesc,
				hero_image: heroImage,
				logo_url: logoUrl,
				primary_color: color,
				about,
				advantages: cleanAdv,
				faq: cleanFaq,
				testimonials: cleanTesti,
				facebook,
				youtube,
			});
			onSaved(r);
			notify('Konten website disimpan. Perubahan tampil pada website publik setelah admin menyetujui publikasi.', 'success');
		} catch {
			notify('Gagal menyimpan konten website. Coba lagi.', 'error');
		} finally { setBusy(false); }
	}

	const previewUrl = '/usaha/' + business.slug;

	return (
		<>
			<h1>Konten Website</h1>
			<p>Atur tampilan dan isi website usahamu. Perubahan tersimpan pada profil usaha dan tampil di website publik setelah publikasi disetujui.</p>

			<div className="mm-panel">
				<h2>Pratinjau Website</h2>
				<p>Lihat tampilan website usahamu pada mode desktop atau mobile.</p>
				<div className="mm-toolbar">
					<Button variant={previewDevice === 'desktop' ? 'primary' : 'secondary'} className={previewDevice === 'desktop' ? 'ax-teal' : ''} onClick={() => setPreviewDevice('desktop')}><Monitor size={16} aria-hidden="true" /> Desktop</Button>
					<Button variant={previewDevice === 'mobile' ? 'primary' : 'secondary'} className={previewDevice === 'mobile' ? 'ax-teal' : ''} onClick={() => setPreviewDevice('mobile')}><Smartphone size={16} aria-hidden="true" /> Mobile</Button>
					<a className="mm-btn" href={previewUrl} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" /> Buka pratinjau</a>
				</div>
				<div className="mm-preview-wrap">
					<iframe
						title="Pratinjau website"
						src={previewUrl}
						className={previewDevice === 'mobile' ? 'mm-preview-mobile' : 'mm-preview-desktop'}
					/>
				</div>
			</div>

			<form className="mm-panel" onSubmit={(e) => { e.preventDefault(); save(); }}>
				<h2>Hero & Identitas</h2>
				<label className="mm-field"><span>Judul hero</span>
					<input className="mm-input" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} placeholder="Rempah pilihan untuk dapur berkah" maxLength={200} />
				</label>
				<label className="mm-field" style={{ marginTop: 14 }}><span>Deskripsi hero</span>
					<textarea className="mm-input" value={heroDesc} onChange={(e) => setHeroDesc(e.target.value)} placeholder="Satu kalimat singkat tentang manfaat utama usahamu." />
				</label>
				<div className="mm-field-grid" style={{ marginTop: 14 }}>
					<label className="mm-field"><span>URL foto hero (https)</span>
						<input className="mm-input" value={heroImage} onChange={(e) => setHeroImage(e.target.value)} placeholder="https://…" type="url" />
					</label>
					<label className="mm-field"><span>URL logo (https, opsional)</span>
						<input className="mm-input" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="https://…" type="url" />
					</label>
				</div>
				<label className="mm-field" style={{ marginTop: 14 }}><span>Warna utama usaha</span>
					<div className="mm-color-row">
						{PRESET_COLORS.map((c) => (
							<button type="button" key={c} className={`mm-swatch ${color === c ? 'active' : ''}`} style={{ background: c }} onClick={() => setColor(c)} aria-label={'Warna ' + c} />
						))}
						<input className="mm-color-input" type="color" value={color} onChange={(e) => setColor(e.target.value)} />
					</div>
				</label>
			</form>

			<form className="mm-panel" onSubmit={(e) => { e.preventDefault(); save(); }}>
				<h2>Keunggulan Usaha (maks 4)</h2>
				{adv.map((a, i) => (
					<div className="mm-field-grid" key={i} style={{ marginBottom: 12 }}>
						<label className="mm-field"><span>Judul keunggulan {i + 1}</span>
							<input className="mm-input" value={a.title} onChange={(e) => setAdvField(i, 'title', e.target.value)} placeholder="Rempah pilihan" />
						</label>
						<label className="mm-field"><span>Deskripsi singkat</span>
							<input className="mm-input" value={a.desc} onChange={(e) => setAdvField(i, 'desc', e.target.value)} placeholder="Dipilih langsung dari petani lokal." />
						</label>
					</div>
				))}
				<div className="mm-toolbar">
					{adv.length < 4 && <Button variant="secondary" type="button" onClick={() => setAdv((p) => [...p, { title: '', desc: '' }])}><Plus size={15} aria-hidden="true" /> Tambah keunggulan</Button>}
				</div>
			</form>

			<form className="mm-panel" onSubmit={(e) => { e.preventDefault(); save(); }}>
				<h2>Tentang Usaha</h2>
				<label className="mm-field"><span>Cerita usaha</span>
					<textarea className="mm-input" value={about} onChange={(e) => setAbout(e.target.value)} placeholder="Ceritakan asal-usul dan nilai usahamu." style={{ minHeight: 140 }} />
				</label>
			</form>

			<form className="mm-panel" onSubmit={(e) => { e.preventDefault(); save(); }}>
				<h2>FAQ & Cara Pemesanan</h2>
				{faq.map((f, i) => (
					<div className="mm-faq-edit" key={i}>
						<input className="mm-input" value={f.q} onChange={(e) => setFaqField(i, 'q', e.target.value)} placeholder="Pertanyaan" />
						<textarea className="mm-input" value={f.a} onChange={(e) => setFaqField(i, 'a', e.target.value)} placeholder="Jawaban" style={{ minHeight: 70 }} />
						<Button variant="secondary" type="button" onClick={() => setFaq((p) => p.filter((_, idx) => idx !== i))}><Trash2 size={15} aria-hidden="true" /> Hapus</Button>
					</div>
				))}
				<div className="mm-toolbar">
					<Button variant="secondary" type="button" onClick={() => setFaq((p) => [...p, { q: '', a: '' }])}><Plus size={15} aria-hidden="true" /> Tambah FAQ</Button>
				</div>
			</form>

			<form className="mm-panel" onSubmit={(e) => { e.preventDefault(); save(); }}>
				<h2>Testimoni</h2>
				<p className="mm-hint" style={{ margin: '0 0 12px' }}>Hanya tampilkan testimoni yang sudah kamu izinkan. Jangan membuat testimoni palsu.</p>
				{testi.map((t, i) => (
					<div className="mm-faq-edit" key={i}>
						<div className="mm-field-grid">
							<input className="mm-input" value={t.name} onChange={(e) => setTestiField(i, 'name', e.target.value)} placeholder="Nama pelanggan" />
							<select className="mm-select" value={t.rating} onChange={(e) => setTestiField(i, 'rating', Number(e.target.value))}>
								<option value={5}>5 bintang</option>
								<option value={4}>4 bintang</option>
								<option value={3}>3 bintang</option>
							</select>
						</div>
						<textarea className="mm-input" value={t.text} onChange={(e) => setTestiField(i, 'text', e.target.value)} placeholder="Isi testimoni." style={{ minHeight: 70 }} />
						<Button variant="secondary" type="button" onClick={() => setTesti((p) => p.filter((_, idx) => idx !== i))}><Trash2 size={15} aria-hidden="true" /> Hapus</Button>
					</div>
				))}
				<div className="mm-toolbar">
					<Button variant="secondary" type="button" onClick={() => setTesti((p) => [...p, { name: '', text: '', rating: 5 }])}><Plus size={15} aria-hidden="true" /> Tambah testimoni</Button>
				</div>
			</form>

			<form className="mm-panel" onSubmit={(e) => { e.preventDefault(); save(); }}>
				<h2>Kanal Tambahan</h2>
				<p className="mm-hint" style={{ margin: '0 0 12px' }}>Kanal lain (Instagram, TikTok, Shopee, WhatsApp, Maps) diatur di halaman Profil Usaha.</p>
				<div className="mm-field-grid">
					<label className="mm-field"><span>Facebook</span>
						<input className="mm-input" value={facebook} onChange={(e) => setFacebook(e.target.value)} placeholder="https://facebook.com/…" type="url" />
					</label>
					<label className="mm-field"><span>YouTube</span>
						<input className="mm-input" value={youtube} onChange={(e) => setYoutube(e.target.value)} placeholder="https://youtube.com/…" type="url" />
					</label>
				</div>
			</form>

			<div className="mm-panel">
				<div className="mm-toolbar">
					<Button className="ax-teal" onClick={save} disabled={busy}>
						{busy ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Menyimpan…</> : 'Simpan konten website'}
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
			</div>
		</>
	);
}
