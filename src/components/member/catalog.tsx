import { confirmAction } from '@/components/ask';
import { Button } from '@/components/arc/button/button';
import { useEffect, useState } from 'react';
import type { RecordModel } from 'pocketbase';
import { Package, Loader2, AlertCircle, Plus, X } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';

const fields: [string, string][] = [
	['sku', 'SKU'],
	['name', 'Nama produk'],
	['category', 'Kategori'],
	['short_description', 'Deskripsi singkat'],
	['full_description', 'Deskripsi lengkap'],
	['price', 'Harga normal'],
	['promo', 'Harga promo'],
	['weight', 'Berat (gram)'],
	['stock', 'Stok'],
	['photo', 'URL foto utama'],
	['photos', 'URL foto tambahan (pisahkan spasi)'],
	['whatsapp', 'Link WhatsApp'],
	['shopee', 'Link Shopee'],
	['tiktok', 'Link TikTok Shop'],
	['whatsapp_message', 'Pesan WhatsApp khusus produk'],
];
const numbers = ['price', 'promo', 'weight', 'stock'];
const urlFields = ['photo', 'whatsapp', 'shopee', 'tiktok'];
const statuses: [string, string][] = [
	['draft', 'Draft'],
	['active', 'Aktif'],
	['inactive', 'Nonaktif'],
	['out_of_stock', 'Stok habis'],
];

const financeFields: [string, string][] = [
	['cost_price', 'Modal pokok'],
	['packaging_cost', 'Biaya kemasan'],
	['marketplace_fee', 'Biaya marketplace'],
	['promotion_cost', 'Biaya promosi'],
	['shipping_subsidy', 'Subsidi ongkir'],
	['return_reserve', 'Cadangan retur'],
];

function statusBadge(v: string) {
	const label = statuses.find(([s]) => s === v)?.[1] ?? 'Draft';
	const cls = v === 'active' ? 's-ready' : v === 'out_of_stock' ? 's-bad' : 's-idle';
	return <span className={`mm-lesson-status ${cls}`}>{label}</span>;
}

export function Catalog() {
	const [rows, setRows] = useState<RecordModel[]>([]);
	const [editing, setEditing] = useState<RecordModel | null>(null);
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState('');
	const [category, setCategory] = useState('all');
	const [status, setStatus] = useState('all');
	const [sortBy, setSortBy] = useState('updated');
	const [message, setMessage] = useState('');
	const [msgType, setMsgType] = useState<'info' | 'error' | 'success'>('info');
	const [busy, setBusy] = useState(false);
	const [loading, setLoading] = useState(true);
	const [financeRec, setFinanceRec] = useState<RecordModel | null>(null);

	useEffect(() => {
		pb.collection('catalog')
			.getFullList({ filter: pb.filter('owner = {:id}', { id: pb.authStore.record?.id }), sort: '-updated' })
			.then(setRows)
			.catch(() => { setMessage('Katalog belum dapat dimuat. Muat ulang halaman untuk mencoba lagi.'); setMsgType('error'); })
			.finally(() => setLoading(false));
	}, []);

	const filtered = rows
		.filter((r) => (r.name + ' ' + r.sku).toLowerCase().includes(query.toLowerCase()))
		.filter((r) => category === 'all' || r.category === category)
		.filter((r) => status === 'all' || r.product_status === status)
		.sort((a, b) => {
			if (sortBy === 'name') return String(a.name).localeCompare(String(b.name));
			if (sortBy === 'price') return Number(b.price) - Number(a.price);
			return String(b.updated).localeCompare(String(a.updated));
		});

	async function loadFinance(productId: string) {
		try {
			const list = await pb.collection('product_finance').getFullList({
				filter: pb.filter('product_id = {:id}', { id: productId }),
			});
			setFinanceRec(list[0] ?? null);
		} catch {
			setFinanceRec(null);
		}
	}

	async function save(data: Record<string, unknown>, id?: string) {
		const result = id
			? await pb.collection('catalog').update(id, data)
			: await pb.collection('catalog').create(data);
		setRows((prev) => [result, ...prev.filter((p) => p.id !== result.id)]);
		return result;
	}

	async function openEditor(rec: RecordModel | null) {
		setEditing(rec);
		setFinanceRec(null);
		setOpen(true);
		if (rec) await loadFinance(rec.id);
	}

	function notify(msg: string, type: 'info' | 'error' | 'success' = 'info') {
		setMessage(msg);
		setMsgType(type);
	}

	return (
		<>
			<h1>Katalog Produk</h1>
			<p>SKU yang sama, di setiap kanal. Kelola data sekali, gunakan di mana saja.</p>
			<div className="mm-toolbar">
				<Button className="ax-teal" onClick={() => openEditor(null)}><Plus size={16} aria-hidden="true" /> Tambah Produk</Button>
			</div>

			{message && (
				<div className={`mm-notice ${msgType}`} role="status">
					<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>{message}</span></div>
				</div>
			)}

			{open && (
				<form className="mm-panel" key={editing?.id ?? 'new'} onSubmit={async (e) => {
					e.preventDefault();
					setBusy(true);
					setMessage('');
					const f = new FormData(e.currentTarget);
					const payload: Record<string, unknown> = { owner: pb.authStore.record?.id, product_status: f.get('product_status') };
					for (const [k] of fields) payload[k] = numbers.includes(k) ? Number(f.get(k) || 0) : String(f.get(k) || '');
					if (Number(payload.promo) > Number(payload.price)) {
						notify('Harga promo tidak boleh melebihi harga normal.', 'error');
						setBusy(false);
						return;
					}
					try {
						const saved = await save(payload, editing?.id);
						const financePayload: Record<string, unknown> = {};
						for (const [k] of financeFields) financePayload[k] = Number(f.get('fin_' + k) || 0);
						if (financeRec) {
							await pb.collection('product_finance').update(financeRec.id, financePayload);
						} else {
							await pb.collection('product_finance').create({ product_id: saved.id, ...financePayload });
							await loadFinance(saved.id);
						}
						setOpen(false);
						notify('Produk dan data keuangan disimpan.', 'success');
					} catch {
						notify('Gagal menyimpan. SKU harus unik dan angka tidak boleh negatif.', 'error');
					} finally {
						setBusy(false);
					}
				}}>
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
						<h2 style={{ margin: 0 }}>{editing ? 'Edit Produk' : 'Tambah Produk'}</h2>
						<button type="button" className="mm-iconbtn" aria-label="Tutup" onClick={() => setOpen(false)}><X size={18} aria-hidden="true" /></button>
					</div>
					<div className="mm-field-grid">
						{fields.map(([k, l]) => (
							<label className="mm-field" key={k}><span>{l}</span>
								<input
									className="mm-input"
									name={k}
									defaultValue={editing?.[k] ?? ''}
									type={numbers.includes(k) ? 'number' : urlFields.includes(k) ? 'url' : 'text'}
									min={numbers.includes(k) ? 0 : undefined}
									required={['sku', 'name'].includes(k)}
								/>
							</label>
						))}
						<label className="mm-field"><span>Status produk</span>
							<select className="mm-select" name="product_status" defaultValue={editing?.product_status ?? 'draft'}>
								{statuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
							</select>
						</label>
					</div>
					<div className="mm-section-title">Modal &amp; Biaya (Privat, tidak tampil di website publik)</div>
					<p>Data keuangan tersimpan terpisah dan hanya dapat diakses oleh Anda dan admin.</p>
					<div className="mm-field-grid">
						{financeFields.map(([k, l]) => (
							<label className="mm-field" key={k}><span>{l}</span>
								<input className="mm-input" name={'fin_' + k} type="number" min={0} defaultValue={financeRec?.[k] ?? 0} />
							</label>
						))}
					</div>
					<div className="mm-toolbar">
						<Button className="ax-teal" type="submit" disabled={busy}>
							{busy ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Menyimpan…</> : 'Simpan produk'}
						</Button>
						<Button variant="secondary" type="button" onClick={() => setOpen(false)}>Batal</Button>
					</div>
				</form>
			)}

			<div className="mm-panel">
				<div className="mm-toolbar">
					<input className="mm-search" placeholder="Cari nama atau SKU…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Cari produk" />
					<select className="mm-select" aria-label="Filter kategori" value={category} onChange={(e) => setCategory(e.target.value)}>
						<option value="all">Semua kategori</option>
						{Array.from(new Set(rows.map((r) => String(r.category)))).filter(Boolean).map((c) => <option key={c}>{c}</option>)}
					</select>
					<select className="mm-select" aria-label="Filter status" value={status} onChange={(e) => setStatus(e.target.value)}>
						<option value="all">Semua status</option>
						{statuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
					</select>
					<select className="mm-select" aria-label="Urutan" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
						<option value="updated">Terbaru</option>
						<option value="name">Nama</option>
						<option value="price">Harga</option>
					</select>
				</div>

				{loading ? (
					<>
						<div className="mm-skeleton mm-skel-block" />
						<div className="mm-skeleton mm-skel-block" />
					</>
				) : rows.length === 0 ? (
					<div className="mm-state">
						<div className="mm-state-icon"><Package size={24} aria-hidden="true" /></div>
						<h3>Belum ada produk</h3>
						<p>Tambahkan produk pertamamu untuk memulai katalog.</p>
						<Button className="ax-teal" onClick={() => openEditor(null)}><Plus size={16} aria-hidden="true" /> Tambah Produk</Button>
					</div>
				) : filtered.length === 0 ? (
					<div className="mm-state">
						<div className="mm-state-icon"><Package size={24} aria-hidden="true" /></div>
						<h3>Tidak ada produk yang cocok</h3>
						<p>Ubah filter atau kata kunci pencarian Anda.</p>
					</div>
				) : (
					<>
						{/* Desktop table */}
						<div className="mm-table-wrap">
							<table className="mm-table">
								<thead>
									<tr><th>Produk</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Status</th><th>Tindakan</th></tr>
								</thead>
								<tbody>
									{filtered.map((r) => (
										<tr key={r.id}>
											<td>
												<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
													{r.photo
														? <img src={r.photo} alt={r.name} style={{ width: 44, height: 44, borderRadius: 7, objectFit: 'cover', border: '1px solid #DCE9EF' }} />
														: <div style={{ width: 44, height: 44, borderRadius: 7, background: 'var(--surface-muted)', display: 'grid', placeItems: 'center', color: 'var(--text-muted)' }}><Package size={18} aria-hidden="true" /></div>}
													<div><strong>{r.name}</strong><br /><span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.sku}</span></div>
												</div>
											</td>
											<td>{r.category || '-'}</td>
											<td>Rp{Number(r.promo || r.price).toLocaleString('id-ID')}</td>
											<td>{r.stock}</td>
											<td>{statusBadge(r.product_status)}</td>
											<td>
												<div className="mm-table-act">
													<Button variant="secondary" size="sm" onClick={() => openEditor(r)}>Edit</Button>
													<Button variant="secondary" size="sm" onClick={async () => {
														const { id, created, updated, owner, ...rest } = r;
														void id; void created; void updated; void owner;
														try {
															await save({ ...rest, sku: r.sku + '-copy', name: r.name + ' (salinan)', product_status: 'draft' });
															notify('Produk diduplikasi sebagai draft.', 'success');
														} catch { notify('Gagal menduplikasi produk.', 'error'); }
													}}>Duplikasi</Button>
													<Button variant="secondary" size="sm" onClick={async () => {
														const next = r.product_status === 'active' ? 'inactive' : 'active';
														if (next === 'inactive' && !await confirmAction('Nonaktifkan produk ini? Produk tidak akan tampil di website publik.', 'Nonaktifkan', true)) return;
														try {
															const result = await pb.collection('catalog').update(r.id, { product_status: next });
															setRows((prev) => prev.map((x) => (x.id === r.id ? result : x)));
														} catch { notify('Status belum dapat diubah.', 'error'); }
													}}>{r.product_status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}</Button>
												</div>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>

						{/* Mobile cards */}
						<div className="mm-prod-cards">
							{filtered.map((r) => (
								<div className="mm-prod-card" key={r.id}>
									<div className="mm-prod-head">
										{r.photo
											? <img src={r.photo} alt={r.name} />
											: <div className="mm-prod-noimg"><Package size={22} aria-hidden="true" /></div>}
										<div style={{ flex: 1, minWidth: 0 }}>
											<strong>{r.name}</strong>
											<div className="mm-prod-sku">{r.sku}</div>
										</div>
										{statusBadge(r.product_status)}
									</div>
									<div className="mm-prod-meta">
										<span>Rp{Number(r.promo || r.price).toLocaleString('id-ID')}</span>
										<span>Stok: {r.stock}</span>
										{r.category && <span>{r.category}</span>}
									</div>
									<div className="mm-table-act">
										<Button variant="secondary" size="sm" onClick={() => openEditor(r)}>Edit</Button>
										<Button variant="secondary" size="sm" onClick={async () => {
											const next = r.product_status === 'active' ? 'inactive' : 'active';
											try {
												const result = await pb.collection('catalog').update(r.id, { product_status: next });
												setRows((prev) => prev.map((x) => (x.id === r.id ? result : x)));
											} catch { notify('Status belum dapat diubah.', 'error'); }
										}}>{r.product_status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}</Button>
									</div>
								</div>
							))}
						</div>
					</>
				)}
			</div>
		</>
	);
}
