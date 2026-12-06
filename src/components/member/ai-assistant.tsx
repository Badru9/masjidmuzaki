import { Button } from '@/components/arc/button/button';
import { useState } from 'react';
import { Sparkles, Copy, CheckCircle2, AlertTriangle, FileText, Tag, MessageSquare, ShoppingCart, LayoutGrid, TrendingUp } from 'lucide-react';
import { promptCards } from '@/data/prompts';

const taskIcons: Record<string, typeof FileText> = {
	'deskripsi-produk': FileText,
	'calon-pembeli': Tag,
	'penawaran-whatsapp': ShoppingCart,
	'balasan-pelanggan': MessageSquare,
	'ide-konten': Sparkles,
	'sop-pesanan': LayoutGrid,
	'komponen-harga': TrendingUp,
	'evaluasi-mingguan': TrendingUp,
};

export function AiAssistant() {
	const [copied, setCopied] = useState('');

	async function copy(text: string, slug: string) {
		try {
			await navigator.clipboard.writeText(text);
			setCopied(slug);
			setTimeout(() => setCopied(''), 2000);
		} catch {
			setCopied('');
		}
	}

	return (
		<>
			<h1>Asisten AI Seller</h1>
			<p>Salin prompt di bawah, isi data usahamu, lalu tempel di ChatGPT. Semua hasil AI wajib diperiksa sebelum dipakai.</p>

			<div className="mm-notice warn">
				<div className="mm-notice-row">
					<AlertTriangle size={18} aria-hidden="true" />
					<span>Jangan memasukkan password, API key, data pelanggan lengkap, atau data rahasia usaha ke AI. Data yang masuk ke AI dianggap keluar dari kendalimu.</span>
				</div>
			</div>

			<div className="mm-panel" style={{ marginBottom: 22 }}>
				<h2>Contoh Tugas yang Bisa Dibantu AI</h2>
				<div className="mm-field-grid">
					{[
						['Membuat deskripsi produk', FileText],
						['Membuat judul produk', Tag],
						['Membuat caption promosi', Sparkles],
						['Menjawab pertanyaan pelanggan', MessageSquare],
						['Menyusun penawaran WhatsApp', ShoppingCart],
						['Merapikan katalog', LayoutGrid],
						['Menganalisis ide penjualan', TrendingUp],
						['Mengevaluasi penjualan mingguan', TrendingUp],
					].map(([label, Icon]) => {
						const I = Icon as typeof FileText;
						return (
							<div key={label as string} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', border: '1px solid #DCE9EF', borderRadius: 9, background: 'var(--surface)' }}>
								<span style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent-subtle)', color: 'var(--accent)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
									<I size={16} aria-hidden="true" />
								</span>
								<span style={{ fontSize: 14, fontWeight: 500, color: 'var(--foreground)' }}>{label as string}</span>
							</div>
						);
					})}
				</div>
			</div>

			<div className="mm-ai-grid">
				{promptCards.map((card) => {
					const Icon = taskIcons[card.slug] || Sparkles;
					return (
						<div className="mm-ai-card" key={card.slug}>
							<div className="mm-ai-icon"><Icon size={20} aria-hidden="true" /></div>
							<h3>{card.title}</h3>
							<p>{card.purpose}</p>
							<div style={{ marginBottom: 10 }}>
								<strong style={{ fontSize: 12, color: 'var(--foreground)' }}>Data yang perlu disiapkan:</strong>
								<ul style={{ paddingLeft: 18, fontSize: 12, color: 'var(--text-secondary)', margin: '6px 0 12px', lineHeight: 1.7 }}>
									{card.dataNeeded.map((d) => <li key={d}>{d}</li>)}
								</ul>
							</div>
							<div className="mm-ai-prompt">{card.template}</div>
							<p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}><strong>Contoh:</strong> {card.example}</p>
							<Button size="sm" className="ax-teal" onClick={() => copy(card.template, card.slug)}>
								{copied === card.slug ? <><CheckCircle2 size={14} aria-hidden="true" /> Tersalin</> : <><Copy size={14} aria-hidden="true" /> Salin Prompt</>}
							</Button>
						</div>
					);
				})}
			</div>
		</>
	);
}
