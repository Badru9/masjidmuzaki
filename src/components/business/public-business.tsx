import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import type { RecordModel } from 'pocketbase';
import {
	ShoppingBag, MessageCircle, MapPin, Clock, Search, ChevronRight, Star,
	Instagram, Facebook, Youtube, Store, ShieldCheck, Package, Truck, Leaf,
	Users, X, Plus, Minus, ExternalLink,
} from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { normalizeWa } from '@/lib/business';
import { Dialog, DialogContent } from '@/components/arc/dialog/dialog';

type Adv = { title: string; desc: string };
type FaqItem = { q: string; a: string };
type Testi = { name: string; text: string; rating?: number };

/** Only allow safe https URLs; blocks javascript:, data:, etc. */
function safeUrl(u: unknown): string {
	const s = String(u || '').trim();
	if (/^https:\/\//i.test(s)) return s;
	return '';
}

function asArray<T>(v: unknown): T[] {
	if (Array.isArray(v)) return v as T[];
	if (typeof v === 'string' && v.trim()) {
		try { const p = JSON.parse(v); if (Array.isArray(p)) return p as T[]; } catch { /* ignore */ }
	}
	return [];
}

function price(n: number | string): string {
	return 'Rp' + Number(n || 0).toLocaleString('id-ID');
}

type ProductView = RecordModel;

export function BusinessClient({ slug, serverProfile, serverProducts }: {
	slug: string;
	serverProfile: RecordModel | null;
	serverProducts: RecordModel[];
}) {
	const [business, setBusiness] = useState<RecordModel | null>(serverProfile);
	const [products, setProducts] = useState<RecordModel[]>(serverProducts);
	const [loading, setLoading] = useState(!serverProfile);
	const [error, setError] = useState('');
	const [query, setQuery] = useState('');
	const [cat, setCat] = useState('all');
	const [active, setActive] = useState<ProductView | null>(null);

	useEffect(() => {
		if (serverProfile) return; // SSR already gave us the public profile
		let cancelled = false;
		setLoading(true);
		const pubFields = 'id,slug,name,description,category,service_area,main_product,hours,logo,cover,logo_url,hero_image,hero_title,hero_description,primary_color,about,advantages,faq,testimonials,whatsapp,maps_url,public_address,instagram,tiktok,shopee_url,facebook,youtube,is_demo,status,created,updated';
		pb.collection('public_business_profiles')
			.getFirstListItem(pb.filter('slug = {:slug}', { slug }), { fields: pubFields })
			.then(async (b) => {
				if (cancelled) return;
				setBusiness(b);
				setProducts(await pb.collection('public_catalog').getFullList({
					filter: pb.filter('public_business_profile_id = {:id} && status = \'active\'', { id: b.id }),
					sort: 'sort_order,name',
				}));
			})
			.catch(async () => {
				if (cancelled) return;
				if (pb.authStore.record) {
					try {
						const b = await pb.collection('businesses').getFirstListItem(pb.filter('slug = {:slug}', { slug }));
						setBusiness({ ...b, _draft: true });
						setProducts(await pb.collection('catalog').getFullList({
							filter: pb.filter('owner = {:id} && product_status = \'active\'', { id: b.owner }),
							sort: 'sort_order,name',
						}));
						return;
					} catch { /* fall through */ }
				}
				setError('Usaha belum diterbitkan atau tidak ditemukan.');
			})
			.finally(() => { if (!cancelled) setLoading(false); });
		return () => { cancelled = true; };
	}, [slug, serverProfile]);

	const accent = safeHex(business?.primary_color) || '#B45309';
	const isDemo = !!business?.is_demo;
	const draft = !!business?._draft;
	const isOwner = pb.authStore.record?.id === business?.owner;

	const wa = draft
		? (business?.consent_whatsapp ? normalizeWa(business?.whatsapp || '') : '')
		: normalizeWa(business?.whatsapp || '');
	const maps = draft
		? (business?.consent_maps && business?.google_status === 'aktif' ? safeUrl(business?.maps_url) : '')
		: safeUrl(business?.maps_url);
	const address = draft
		? (business?.consent_address ? business?.public_address : '')
		: (business?.public_address || '');

	const logoUrl = business?.logo ? pb.files.getURL(business, business.logo) : safeUrl(business?.logo_url);
	const heroImg = business?.cover ? pb.files.getURL(business, business.cover) : safeUrl(business?.hero_image);

	const advantages = asArray<Adv>(business?.advantages).slice(0, 4);
	const faqItems = asArray<FaqItem>(business?.faq);
	const testimonials = asArray<Testi>(business?.testimonials);

	const cats = useMemo(() => {
		const set = new Set<string>();
		products.forEach((p) => { if (p.category) set.add(String(p.category)); });
		return ['all', ...Array.from(set)];
	}, [products]);

	const filtered = useMemo(() => {
		return products.filter((p) => {
			const okCat = cat === 'all' || p.category === cat;
			const q = query.trim().toLowerCase();
			const okQ = !q || String(p.name || '').toLowerCase().includes(q) || String(p.short_description || p.description || '').toLowerCase().includes(q);
			return okCat && okQ;
		});
	}, [products, cat, query]);

	const featured = products.slice(0, 4);

	if (loading) return <main className="bw"><div className="bw-loading">Memuat website usaha…</div></main>;
	if (!business) {
		return (
			<main className="bw">
				<div className="bw-empty">
					<h1>Usaha tidak ditemukan</h1>
					<p>{error || 'Website usaha ini belum tersedia atau belum diterbitkan.'}</p>
					<a className="bw-btn" href="/">Kembali ke beranda</a>
				</div>
			</main>
		);
	}

	const heroTitle = business?.hero_title || business?.name || '';
	const heroDesc = business?.hero_description || business?.description || '';

	const channels = [
		{ key: 'wa', label: 'WhatsApp', url: wa ? 'https://wa.me/' + wa : '', icon: MessageCircle },
		{ key: 'shopee', label: 'Shopee', url: safeUrl(business?.shopee_url), icon: ShoppingBag },
		{ key: 'tiktok', label: 'TikTok Shop', url: safeUrl(business?.tiktok), icon: Store },
		{ key: 'instagram', label: 'Instagram', url: safeUrl(business?.instagram), icon: Instagram },
		{ key: 'facebook', label: 'Facebook', url: safeUrl(business?.facebook), icon: Facebook },
		{ key: 'youtube', label: 'YouTube', url: safeUrl(business?.youtube), icon: Youtube },
	].filter((c) => c.url);

	const embedMap = maps ? (maps + (maps.includes('?') ? '&' : '?') + 'output=embed') : '';

	return (
		<main className="bw" style={{ '--bw-accent': accent } as CSSProperties}>
			{isDemo && <div className="bw-demo-bar">DEMO, data simulasi, bukan usaha aktif dan belum menerima transaksi.</div>}
			{draft && isOwner && (
				<div className="bw-draft-bar">Ini pratinjau draf. Website kamu belum terbit. Pengunjung umum belum dapat melihat halaman ini.</div>
			)}

			{/* Header */}
			<header className="bw-header">
				<div className="bw-header-inner">
					<a className="bw-brand" href={'/usaha/' + slug}>
						{logoUrl ? <img src={logoUrl} alt={business.name} /> : <span className="bw-brand-mark">{initials(business.name)}</span>}
						<span className="bw-brand-name">{business.name}</span>
					</a>
					<nav className="bw-nav">
						<a href="#produk">Produk</a>
						{advantages.length > 0 && <a href="#keunggulan">Keunggulan</a>}
						<a href="#tentang">Tentang</a>
						{(maps || address || business?.service_area) && <a href="#lokasi">Lokasi</a>}
						{faqItems.length > 0 && <a href="#faq">FAQ</a>}
					</nav>
					<div className="bw-header-cta">
						{wa
							? <a className="bw-btn bw-btn-wa" href={'https://wa.me/' + wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} /> Pesan via WhatsApp</a>
							: <button className="bw-btn" type="button" disabled>WhatsApp belum dihubungkan</button>}
					</div>
				</div>
			</header>

			{/* Hero */}
			<section className="bw-hero">
				{heroImg && <img className="bw-hero-bg" src={heroImg} alt="" />}
				<div className="bw-hero-overlay" />
				<div className="bw-hero-inner">
					{business?.category && <span className="bw-hero-kicker">{business.category}</span>}
					<h1>{heroTitle}</h1>
					{heroDesc && <p>{heroDesc}</p>}
					<div className="bw-hero-actions">
						<a className="bw-btn" href="#produk"><Package size={17} /> Lihat Produk</a>
						{wa
							? <a className="bw-btn bw-btn-ghost-light" href={'https://wa.me/' + wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} /> Hubungi Kami</a>
							: <a className="bw-btn bw-btn-ghost-light" href="#lokasi"><MapPin size={17} /> Hubungi Kami</a>}
					</div>
				</div>
			</section>

			{/* Keunggulan */}
			{advantages.length > 0 && (
				<section className="bw-section" id="keunggulan">
					<div className="bw-container">
						<h2 className="bw-section-title">Keunggulan Usaha</h2>
						<div className="bw-adv-grid">
							{advantages.map((a, i) => {
								const icons = [Leaf, ShieldCheck, Package, Users];
								const Icon = icons[i % icons.length];
								return (
									<div className="bw-adv" key={i}>
										<span className="bw-adv-ic"><Icon size={20} /></span>
										<h3>{a.title}</h3>
										<p>{a.desc}</p>
									</div>
								);
							})}
						</div>
					</div>
				</section>
			)}

			{/* Produk unggulan */}
			{featured.length > 0 && (
				<section className="bw-section bw-section-soft" id="produk-unggulan">
					<div className="bw-container">
						<div className="bw-section-head">
							<h2 className="bw-section-title">Produk Unggulan</h2>
							<a className="bw-link" href="#produk">Semua produk <ChevronRight size={15} /></a>
						</div>
						<div className="bw-prod-grid">
							{featured.map((p) => (
								<ProductCard key={p.id} p={p} business={business} wa={wa} onOpen={() => setActive(p as ProductView)} />
							))}
						</div>
					</div>
				</section>
			)}

			{/* Seluruh katalog */}
			<section className="bw-section" id="produk">
				<div className="bw-container">
					<h2 className="bw-section-title">Seluruh Katalog</h2>
					<div className="bw-catalog-toolbar">
						<div className="bw-search">
							<Search size={16} />
							<input type="search" placeholder="Cari produk…" value={query} onChange={(e) => setQuery(e.target.value)} />
						</div>
						<div className="bw-cat-chips">
							{cats.map((c) => (
								<button key={c} className={'bw-chip' + (cat === c ? ' active' : '')} onClick={() => setCat(c)}>
									{c === 'all' ? 'Semua' : c}
								</button>
							))}
						</div>
					</div>
					{filtered.length === 0 ? (
						<p className="bw-muted">Tidak ada produk yang cocok. Hubungi pemilik usaha untuk informasi penawaran.</p>
					) : (
						<div className="bw-prod-grid">
							{filtered.map((p) => (
								<ProductCard key={p.id} p={p} business={business} wa={wa} onOpen={() => setActive(p as ProductView)} />
							))}
						</div>
					)}
				</div>
			</section>

			{/* Tentang */}
			{(business?.about || business?.description) && (
				<section className="bw-section bw-section-soft" id="tentang">
					<div className="bw-container bw-about">
						<h2 className="bw-section-title">Tentang {business.name}</h2>
						<p className="bw-about-text">{business.about || business.description}</p>
						{business?.main_product && <p className="bw-about-main">Produk utama: <strong>{business.main_product}</strong></p>}
					</div>
				</section>
			)}

			{/* Lokasi & layanan */}
			{(maps || address || business?.service_area || business?.hours) && (
				<section className="bw-section" id="lokasi">
					<div className="bw-container bw-loc-grid">
						<div className="bw-loc-info">
							<h2 className="bw-section-title">Lokasi & Layanan</h2>
							{address && <p className="bw-loc-line"><MapPin size={17} /> {address}</p>}
							{business?.service_area && <p className="bw-loc-line"><Truck size={17} /> Area layanan: {business.service_area}</p>}
							{business?.hours && <p className="bw-loc-line"><Clock size={17} /> {business.hours}</p>}
							{maps && <a className="bw-btn" href={maps} target="_blank" rel="noopener noreferrer"><MapPin size={16} /> Buka di Google Maps</a>}
							{!maps && <p className="bw-muted">Maps belum tersedia.</p>}
						</div>
						{embedMap && (
							<div className="bw-map">
								<iframe title="Lokasi usaha" src={embedMap} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
							</div>
						)}
					</div>
				</section>
			)}

			{/* Kanal penjualan */}
			{channels.length > 0 && (
				<section className="bw-section bw-section-soft" id="kanal">
					<div className="bw-container">
						<h2 className="bw-section-title">Kanal Penjualan</h2>
						<div className="bw-channels">
							{channels.map((c) => (
								<a key={c.key} className="bw-channel" href={c.url} target="_blank" rel="noopener noreferrer">
									<c.icon size={20} /> <span>{c.label}</span> <ExternalLink size={13} />
								</a>
							))}
						</div>
					</div>
				</section>
			)}

			{/* Testimoni */}
			{testimonials.length > 0 && (
				<section className="bw-section" id="testimoni">
					<div className="bw-container">
						<h2 className="bw-section-title">Testimoni</h2>
						<div className="bw-testi-grid">
							{testimonials.map((t, i) => (
								<figure className="bw-testi" key={i}>
									<div className="bw-testi-stars">
										{Array.from({ length: 5 }).map((_, s) => (
											<Star key={s} size={14} className={s < (t.rating || 5) ? 'filled' : ''} />
										))}
									</div>
									<blockquote>{t.text}</blockquote>
									<figcaption>{t.name}</figcaption>
								</figure>
							))}
						</div>
					</div>
				</section>
			)}

			{/* FAQ */}
			{faqItems.length > 0 && (
				<section className="bw-section bw-section-soft" id="faq">
					<div className="bw-container">
						<h2 className="bw-section-title">FAQ & Cara Pemesanan</h2>
						<div className="bw-faq">
							{faqItems.map((f, i) => <FaqRow key={i} q={f.q} a={f.a} />)}
						</div>
					</div>
				</section>
			)}

			{/* Footer */}
			<footer className="bw-footer">
				<div className="bw-container bw-footer-grid">
					<div className="bw-footer-brand">
						{logoUrl ? <img src={logoUrl} alt="" /> : <span className="bw-brand-mark sm">{initials(business.name)}</span>}
						<div>
							<strong>{business.name}</strong>
							<small>{business.category || 'Usaha jamaah'}</small>
						</div>
					</div>
					<div className="bw-footer-col">
						<span>Kontak</span>
						{wa ? <a href={'https://wa.me/' + wa} target="_blank" rel="noopener noreferrer">WhatsApp</a> : <small>WhatsApp belum dihubungkan</small>}
						{address && <small>{address}</small>}
						{business?.hours && <small>{business.hours}</small>}
					</div>
					{channels.length > 0 && (
						<div className="bw-footer-col">
							<span>Media Sosial</span>
							{channels.map((c) => (
								<a key={c.key} href={c.url} target="_blank" rel="noopener noreferrer">{c.label}</a>
							))}
						</div>
					)}
				</div>
				<div className="bw-footer-bottom">
					<small>© {new Date().getFullYear()} {business.name}. Semua hak dilindungi.</small>
					<small className="bw-nurtured">Dibina melalui Program Masjid Muzaki</small>
				</div>
			</footer>

			{/* Product detail modal */}
			<Dialog open={!!active} onOpenChange={(o) => { if (!o) setActive(null); }}>
				<DialogContent className="bw-modal" title={active?.name ?? ''} description={active ? `Detail produk ${active.name}` : undefined}>
					{active && <ProductDetail product={active} business={business} wa={wa} products={products} onPick={setActive} />}
				</DialogContent>
			</Dialog>
		</main>
	);
}

function ProductCard({ p, business, wa, onOpen }: {
	p: RecordModel; business: RecordModel; wa: string; onOpen: () => void;
}) {
	const draft = !!business._draft;
	const img = p.image_main ? pb.files.getURL(p, p.image_main) : safeUrl(p.photo);
	const out = draft ? (p.product_status === 'out_of_stock' || Number(p.stock) <= 0) : !!p.out_of_stock;
	const pWa = normalizeWa(p.whatsapp || business.whatsapp || '');
	const msg = p.whatsapp_message || `Assalamu'alaikum, saya melihat ${p.name} di website ${business.name}. Apakah produknya masih tersedia?`;
	const promo = Number(p.promo || 0);
	const priceVal = Number(p.price || 0);
	return (
		<article className="bw-prod">
			<button className="bw-prod-media" onClick={onOpen} aria-label={'Lihat detail ' + p.name}>
				{img ? <img src={img} alt={p.name} loading="lazy" /> : <div className="bw-prod-noimg"><Package size={28} /></div>}
				{out && <span className="bw-prod-badge out">Stok habis</span>}
				{promo > 0 && !out && <span className="bw-prod-badge promo">Promo</span>}
			</button>
			<div className="bw-prod-body">
				<small className="bw-prod-cat">{p.category}{p.variant_value ? ' · ' + p.variant_value : ''}</small>
				<h3><button onClick={onOpen}>{p.name}</button></h3>
				{p.short_description && <p>{p.short_description}</p>}
				<div className="bw-prod-price">
					<strong>{price(promo || priceVal)}</strong>
					{promo > 0 && <s>{price(priceVal)}</s>}
				</div>
				<div className="bw-prod-act">
					<button className="bw-btn bw-btn-sm" onClick={onOpen}>Detail</button>
					{pWa && !out
						? <a className="bw-btn bw-btn-sm bw-btn-wa" href={'https://wa.me/' + pWa + '?text=' + encodeURIComponent(msg)} target="_blank" rel="noopener noreferrer"><MessageCircle size={14} /> Pesan</a>
						: <button className="bw-btn bw-btn-sm" disabled>Pesan</button>}
				</div>
			</div>
		</article>
	);
}

function ProductDetail({ product, business, wa, products, onPick }: {
	product: ProductView; business: RecordModel; wa: string; products: RecordModel[]; onPick: (p: ProductView) => void;
}) {
	const draft = !!business._draft;
	const img = (product as RecordModel).image_main ? pb.files.getURL(product as RecordModel, (product as RecordModel).image_main) : safeUrl(product.photo);
	const out = draft ? (product.product_status === 'out_of_stock' || Number(product.stock) <= 0) : !!product.out_of_stock;
	const pWa = normalizeWa(product.whatsapp || business.whatsapp || '');
	const msg = product.whatsapp_message || `Assalamu'alaikum, saya melihat ${product.name} di website ${business.name}. Apakah produknya masih tersedia?`;
	const promo = Number(product.promo || 0);
	const priceVal = Number(product.price || 0);
	const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3);
	return (
		<>
			<div className="bw-modal-grid">
				<div className="bw-modal-media">
					{img ? <img src={img} alt={product.name} /> : <div className="bw-prod-noimg lg"><Package size={40} /></div>}
				</div>
				<div className="bw-modal-info">
					<small className="bw-prod-cat">{product.category}{product.variant_value ? ' · ' + product.variant_value : ''}</small>
					<div className="bw-prod-price lg">
						<strong>{price(promo || priceVal)}</strong>
						{promo > 0 && <s>{price(priceVal)}</s>}
					</div>
					<p className="bw-modal-status">{out ? 'Stok habis' : 'Tersedia'}</p>
					{(product.full_description || product.short_description || product.description) && (
						<p className="bw-modal-desc">{product.full_description || product.short_description || product.description}</p>
					)}
					<div className="bw-modal-act">
						{pWa && !out
							? <a className="bw-btn bw-btn-wa" href={'https://wa.me/' + pWa + '?text=' + encodeURIComponent(msg)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> Pesan via WhatsApp</a>
							: <button className="bw-btn" disabled>Pesan via WhatsApp</button>}
						{safeUrl(product.shopee) && <a className="bw-btn bw-btn-ghost" href={safeUrl(product.shopee)} target="_blank" rel="noopener noreferrer"><ShoppingBag size={16} /> Shopee</a>}
					</div>
				</div>
			</div>
			{related.length > 0 && (
				<div className="bw-modal-related">
					<h3>Produk terkait</h3>
					<div className="bw-related-grid">
						{related.map((p) => {
							const rImg = p.image_main ? pb.files.getURL(p, p.image_main) : safeUrl(p.photo);
							return (
								<button className="bw-related" key={p.id} onClick={() => onPick(p as ProductView)}>
									{rImg ? <img src={rImg} alt={p.name} loading="lazy" /> : <div className="bw-prod-noimg"><Package size={20} /></div>}
									<span>{p.name}</span>
									<strong>{price(Number(p.price || 0))}</strong>
								</button>
							);
						})}
					</div>
				</div>
			)}
		</>
	);
}

function FaqRow({ q, a }: { q: string; a: string }) {
	const [open, setOpen] = useState(false);
	return (
		<div className={'bw-faq-row' + (open ? ' open' : '')}>
			<button className="bw-faq-q" onClick={() => setOpen((o) => !o)}>
				<span>{q}</span>
				{open ? <Minus size={16} /> : <Plus size={16} />}
			</button>
			{open && <p className="bw-faq-a">{a}</p>}
		</div>
	);
}

function safeHex(v: unknown): string {
	const s = String(v || '').trim();
	return /^#[0-9a-fA-F]{6}$/.test(s) ? s : '';
}

function initials(name: string): string {
	const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return 'U';
	return (parts[0][0] || 'U') + (parts[1]?.[0] || '');
}
