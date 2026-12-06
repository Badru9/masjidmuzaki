import { Button } from '@/components/arc/button/button';
import { useState } from 'react';
import { Download, Upload, Copy, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

const PROMPT = 'Saya mengikuti Program Masjid Muzaki. Bantu sesuaikan katalog saya dengan kolom Template Masjid Muzaki. Petakan kolom, jangan mengarang data, ubah harga/stok menjadi angka, berat menjadi gram, pastikan SKU unik, gunakan status draft jika belum lengkap, pisahkan foto utama/tambahan, dan tandai data bermasalah. Jangan memasukkan modal, laba, password, OTP, login marketplace, rekening, atau data pelanggan. Tampilkan pemetaan dahulu dan tunggu persetujuan saya sebelum membuat CSV UTF-8.';

type Preview = {
	headers: string[];
	columns: string[];
	mapping: Record<string, string>;
	rows: { line: number; values: Record<string, string>; issues: string[]; exists: boolean; duplicateInFile: boolean }[];
	ready: number;
	broken: number;
	duplicates: number;
	existing: number;
	failedPhotos?: number;
	created?: number;
	updated?: number;
	skipped?: number;
	error?: string;
};

/** Pustaka spreadsheet cukup besar, jadi baru dimuat saat dipakai. */
const catalog = () => import('@/lib/catalog-import');

async function download(format: 'csv' | 'xlsx', template: boolean) {
	const blob = await (await catalog()).catalogFile(format, template);
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = (template ? 'template-katalog-masjid-muzaki.' : 'katalog-masjid-muzaki.') + format;
	a.click();
	URL.revokeObjectURL(url);
}

export function CatalogImport({ onDone }: { onDone: () => void }) {
	const [file, setFile] = useState<File | null>(null);
	const [preview, setPreview] = useState<Preview | null>(null);
	const [mapping, setMapping] = useState<Record<string, string>>({});
	const [mode, setMode] = useState('skip');
	const [consent, setConsent] = useState(false);
	const [message, setMessage] = useState('');
	const [msgType, setMsgType] = useState<'info' | 'error' | 'success'>('info');
	const [busy, setBusy] = useState(false);
	const [copied, setCopied] = useState(false);

	function notify(msg: string, type: 'info' | 'error' | 'success' = 'info') {
		setMessage(msg);
		setMsgType(type);
	}

	async function send(intent: 'preview' | 'commit') {
		if (!file) return;
		setBusy(true);
		setMessage('');
		try {
			const data = await (await catalog()).importCatalog(file, { intent, mode, consent, mapping }) as Preview;
			if (intent === 'preview') {
				setPreview(data);
				setMapping(data.mapping || {});
			} else {
				notify(`Selesai. Dibuat ${data.created || 0}, diperbarui ${data.updated || 0}, dilewati ${data.skipped || 0}, foto gagal ${data.failedPhotos || 0}.`, 'success');
				setPreview(null);
				onDone();
			}
		} catch (error) {
			notify(error instanceof Error && error.message ? error.message : 'Impor gagal. Periksa berkas lalu coba lagi.', 'error');
		} finally {
			setBusy(false);
		}
	}

	return (
		<div className="mm-panel">
			<h2>Impor dan Ekspor Katalog</h2>
			<p>Pilot menerima CSV UTF-8 atau XLSX, maksimal 20 produk dan 5 MB. Harga modal tidak diimpor dan tidak diekspor.</p>
			<div className="mm-notice warn">
				<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>Jangan unggah informasi rahasia, password, OTP, rekening, atau data pelanggan ke ChatGPT maupun ke berkas impor.</span></div>
			</div>
			<div className="mm-toolbar">
				<Button variant="secondary" size="sm" type="button" onClick={() => download('xlsx', true).catch(() => notify('Template belum terunduh. Coba lagi.', 'error'))}><Download size={15} aria-hidden="true" /> Template XLSX</Button>
				<Button variant="secondary" size="sm" type="button" onClick={() => download('csv', true).catch(() => notify('Template belum terunduh. Coba lagi.', 'error'))}><Download size={15} aria-hidden="true" /> Template CSV</Button>
				<Button variant="secondary" size="sm" type="button" onClick={() => download('xlsx', false).catch(() => notify('Ekspor gagal. Coba lagi.', 'error'))}><Download size={15} aria-hidden="true" /> Ekspor XLSX</Button>
				<Button variant="secondary" size="sm" type="button" onClick={() => download('csv', false).catch(() => notify('Ekspor gagal. Coba lagi.', 'error'))}><Download size={15} aria-hidden="true" /> Ekspor CSV</Button>
				<Button size="sm" className="ax-teal" type="button" onClick={async () => {
					try { await navigator.clipboard.writeText(PROMPT); setCopied(true); }
					catch { notify(PROMPT); }
				}}><Copy size={15} aria-hidden="true" /> {copied ? 'Prompt tersalin' : 'Salin Prompt ChatGPT'}</Button>
			</div>
			<label className="mm-field" style={{ marginBottom: 16 }}><span>Sumber berkas</span>
				<select className="mm-select" defaultValue="template" aria-label="Sumber impor">
					<option value="shopee">Ekspor Shopee</option>
					<option value="template">Template Masjid Muzaki</option>
					<option value="lain">TikTok Shop, BigSeller, Komplace, atau spreadsheet lain</option>
				</select>
			</label>
			<label className="mm-field" style={{ marginBottom: 16 }}><span>Berkas katalog (CSV atau XLSX)</span>
				<input className="mm-input" type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={(e) => { setFile(e.target.files?.[0] || null); setPreview(null); }} />
			</label>
			<div className="mm-toolbar">
				<Button className="ax-teal" type="button" disabled={!file || busy} onClick={() => send('preview')}>
					{busy ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Memeriksa…</> : <><Upload size={16} aria-hidden="true" /> Impor Katalog</>}
				</Button>
			</div>

			{preview && (
				<>
					<div className="mm-notice info">
						<div className="mm-notice-row"><AlertCircle size={18} aria-hidden="true" /><span>Siap {preview.ready}. Bermasalah {preview.broken}. SKU ganda atau sudah ada {preview.duplicates}. Produk lama {preview.existing}.</span></div>
					</div>
					<div className="mm-section-title">Pemetaan Kolom</div>
					<div className="mm-field-grid">
						{preview.columns.map((column) => (
							<label className="mm-field" key={column}><span>{column}</span>
								<select className="mm-select" value={mapping[column] || ''} onChange={(e) => setMapping((prev) => ({ ...prev, [column]: e.target.value }))}>
									<option value="">Tidak dipetakan</option>
									{preview.headers.map((header) => <option key={header} value={header}>{header}</option>)}
								</select>
							</label>
						))}
					</div>
					<Button variant="secondary" size="sm" type="button" onClick={() => send('preview')}>Perbarui pratinjau</Button>
					<div className="mm-table-wrap" style={{ marginTop: 14 }}>
						<table className="mm-table">
							<thead><tr><th>Baris</th><th>SKU</th><th>Nama</th><th>Status</th><th>Catatan</th></tr></thead>
							<tbody>
								{preview.rows.map((row) => (
									<tr key={row.line}>
										<td>{row.line}</td>
										<td>{row.values.sku}</td>
										<td>{row.values.nama_produk}</td>
										<td>{row.exists ? 'Produk lama' : 'Baru'}</td>
										<td>{row.issues.join('; ') || 'Siap'}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					<fieldset className="mm-fieldset">
						<legend>Jika SKU sudah ada</legend>
						<label className="mm-check"><input type="radio" name="mode" checked={mode === 'skip'} onChange={() => setMode('skip')} /> Lewati</label>
						<label className="mm-check"><input type="radio" name="mode" checked={mode === 'update'} onChange={() => setMode('update')} /> Perbarui</label>
					</fieldset>
					<label className="mm-check">
						<input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> Saya berhak menggunakan foto ini dan setuju foto disalin ke penyimpanan aplikasi.
					</label>
					<Button className="ax-teal" type="button" disabled={busy} onClick={() => send('commit')}>Simpan impor</Button>
				</>
			)}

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

export { PROMPT };
