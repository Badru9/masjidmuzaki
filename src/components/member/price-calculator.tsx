import { Button } from '@/components/arc/button/button';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { Calculator, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';

const costFields: [string, string][] = [
	['cost_price', 'Modal pokok'],
	['packaging_cost', 'Biaya kemasan'],
	['marketplace_fee', 'Biaya admin marketplace'],
	['promotion_cost', 'Biaya promosi'],
	['shipping_subsidy', 'Subsidi ongkir'],
	['return_reserve', 'Cadangan retur'],
];

export function PriceCalculator() {
	const [products, setProducts] = useState<RecordModel[]>([]);
	const [selectedId, setSelectedId] = useState('');
	const [finance, setFinance] = useState<RecordModel | null>(null);
	const [values, setValues] = useState<Record<string, number>>({});
	const [price, setPrice] = useState(0);
	const [message, setMessage] = useState('');
	const [msgType, setMsgType] = useState<'info' | 'error' | 'success'>('info');
	const [busy, setBusy] = useState(false);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		pb.collection('catalog')
			.getFullList({ filter: pb.filter('owner = {:id}', { id: pb.authStore.record?.id }), sort: '-updated' })
			.then((p) => { setProducts(p); if (p[0]) setSelectedId(p[0].id); })
			.catch(() => { setMessage('Belum ada produk. Tambahkan produk di katalog dahulu.'); setMsgType('error'); })
			.finally(() => setLoading(false));
	}, []);

	useEffect(() => {
		if (!selectedId) return;
		pb.collection('product_finance')
			.getFullList({ filter: pb.filter('product_id = {:id}', { id: selectedId }) })
			.then((list) => {
				const f = list[0] ?? null;
				setFinance(f);
				const v: Record<string, number> = {};
				for (const [k] of costFields) v[k] = f?.[k] ?? 0;
				setValues(v);
				const prod = products.find((p) => p.id === selectedId);
				setPrice(Number(prod?.price) || 0);
			})
			.catch(() => { setMessage('Data keuangan belum dapat dimuat.'); setMsgType('error'); });
	}, [selectedId, products]);

	const totalCost = costFields.reduce((a, [k]) => a + (values[k] || 0), 0);
	const profit = price - totalCost;
	const margin = price > 0 ? Math.round((profit / price) * 100) : 0;
	const suggestedPrice = Math.ceil(totalCost * 1.25 / 1000) * 1000;
	const minPrice = totalCost;

	async function save() {
		if (!selectedId) return;
		setBusy(true);
		setMessage('');
		try {
			const payload: Record<string, unknown> = {};
			for (const [k] of costFields) payload[k] = values[k] || 0;
			if (finance) {
				await pb.collection('product_finance').update(finance.id, payload);
			} else {
				await pb.collection('product_finance').create({ product_id: selectedId, ...payload });
			}
			setMessage('Data biaya tersimpan. Modal hanya terlihat olehmu dan admin.');
			setMsgType('success');
		} catch {
			setMessage('Gagal menyimpan. Coba lagi.');
			setMsgType('error');
		} finally {
			setBusy(false);
		}
	}

	if (loading) {
		return <div className="mm-panel"><div className="mm-skeleton mm-skel-block" /></div>;
	}

	if (products.length === 0) {
		return (
			<div className="mm-panel">
				<h2>Kalkulator Harga Jual</h2>
				<div className="mm-state">
					<div className="mm-state-icon"><Calculator size={24} aria-hidden="true" /></div>
					<h3>Belum ada produk</h3>
					<p>Tambahkan produk di Katalog Produk dahulu untuk menghitung harga jual.</p>
					<Link className="mm-btn" to="/member/katalog-produk">Buka katalog</Link>
				</div>
			</div>
		);
	}

	return (
		<div className="mm-panel">
			<h2>Kalkulator Harga Jual</h2>
			<p>Pilih produk, isi biaya, lalu lihat harga jual dan keuntungan. Modal hanya terlihat olehmu dan admin, tidak muncul di katalog atau website publik.</p>
			<label className="mm-field" style={{ marginBottom: 16 }}><span>Pilih produk</span>
				<select className="mm-select" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
					{products.map((p) => <option key={p.id} value={p.id}>{p.name} {p.sku ? '(' + p.sku + ')' : ''}</option>)}
				</select>
			</label>
			<div className="mm-field-grid">
				{costFields.map(([k, label]) => (
					<label className="mm-field" key={k}><span>{label}</span>
						<input className="mm-input" type="number" min={0} value={values[k] ?? 0}
							onChange={(e) => setValues((v) => ({ ...v, [k]: Number(e.target.value) }))} />
					</label>
				))}
				<label className="mm-field"><span>Harga jual saat ini</span>
					<input className="mm-input" type="number" min={0} value={price}
						onChange={(e) => setPrice(Number(e.target.value))} />
				</label>
			</div>
			<div className="mm-calc-result">
				<div>Total biaya: <strong>Rp{totalCost.toLocaleString('id-ID')}</strong></div>
				<div>Laba per produk: <strong>Rp{profit.toLocaleString('id-ID')}</strong></div>
				<div>Margin: <strong>{margin}%</strong></div>
				<div>Harga minimum (tidak boleh dilanggar): <strong>Rp{minPrice.toLocaleString('id-ID')}</strong></div>
				<div>Saran harga jual (margin 25%): <strong>Rp{suggestedPrice.toLocaleString('id-ID')}</strong></div>
				{profit <= 0 && <span className="mm-calc-bad">Harga jual masih di bawah total biaya. Naikkan harga atau turunkan biaya.</span>}
			</div>
			<div className="mm-toolbar">
				<Button className="ax-teal" onClick={save} disabled={busy}>
					{busy ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Menyimpan…</> : 'Simpan biaya'}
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
	);
}
