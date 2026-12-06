import { useId, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import { cocopeatCases, BANNER_TEXT, FOOTER_NOTE, type CaseBlock } from '@/data/cocopeat-cases';

function Block({ block }: { block: CaseBlock }) {
	switch (block.type) {
		case 'heading':
			return <h4 className="mm-case-heading">{block.text}</h4>;
		case 'paragraph':
			return <p className="mm-case-paragraph">{block.text}</p>;
		case 'bullets':
			return (
				<ul className="mm-case-bullets">
					{block.items.map((it, i) => <li key={i}>{it}</li>)}
				</ul>
			);
		case 'quote':
			return <blockquote className="mm-case-quote">{block.text}</blockquote>;
		case 'label':
			return <p className="mm-case-label">{block.text}</p>;
		case 'table':
			return (
				<div className="mm-case-table-wrap" role="region" aria-label="Tabel simulasi keuangan" tabIndex={0}>
					<table className="mm-case-table">
						<thead>
							<tr>{block.columns.map((c, i) => <th key={i}>{c}</th>)}</tr>
						</thead>
						<tbody>
							{block.rows.map((row, ri) => (
								<tr key={ri}>
									{row.map((cell, ci) => <td key={ci} data-label={block.columns[ci]}>{cell}</td>)}
								</tr>
							))}
						</tbody>
					</table>
				</div>
			);
		default:
			return null;
	}
}

export function CocopeatCasePanel({ moduleSlug }: { moduleSlug: string }) {
	const caseData = cocopeatCases[moduleSlug];
	const [open, setOpen] = useState(false);
	const panelId = useId();
	const buttonId = useId();

	if (!caseData) return null;

	return (
		<section className="mm-case-panel" aria-labelledby={buttonId}>
			<button
				id={buttonId}
				type="button"
				className="mm-case-trigger"
				aria-expanded={open}
				aria-controls={panelId}
				onClick={() => setOpen((v) => !v)}
			>
				<span className="mm-case-trigger-text">Lihat Contoh Jawaban, Studi Kasus Cocopeat.id</span>
				<ChevronDown size={18} aria-hidden="true" className={`mm-case-chevron ${open ? 'is-open' : ''}`} />
			</button>

			{open && (
				<div id={panelId} className="mm-case-body" role="region" aria-labelledby={buttonId}>
					<div className="mm-case-banner" role="note">
						<Info size={18} aria-hidden="true" className="mm-case-banner-icon" />
						<p>{BANNER_TEXT.split('\n').map((line, i) => (
							<span key={i} className="mm-case-banner-line">{line}</span>
						))}</p>
					</div>

					<h3 className="mm-case-title">Contoh Jawaban Tugas Akhir, Studi Kasus Cocopeat.id</h3>
					<div className="mm-case-section-title">{caseData.sectionTitle}</div>

					<div className="mm-case-blocks">
						{caseData.blocks.map((block, i) => <Block key={i} block={block} />)}
					</div>

					<p className="mm-case-footer-note" role="note">{FOOTER_NOTE}</p>
				</div>
			)}
		</section>
	);
}
