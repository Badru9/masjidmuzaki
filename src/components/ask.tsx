import { useEffect, useState } from 'react';
import { Button } from '@/components/arc/button/button';
import { Dialog, DialogContent } from '@/components/arc/dialog/dialog';
import { Textarea } from '@/components/arc/textarea/textarea';

/** Pengganti `confirm()` dan `prompt()` bawaan browser, memakai Arc Dialog. */
type Request = {
	title: string;
	description?: string;
	confirmLabel: string;
	danger?: boolean;
	/** Bila diisi, dialog meminta teks. */
	field?: { label: string; defaultValue?: string };
	done: (value: string | null) => void;
};

let show: ((request: Request) => void) | null = null;

const open = (request: Omit<Request, 'done'>) =>
	new Promise<string | null>((done) => {
		if (show) show({ ...request, done });
		else done(null);
	});

export async function confirmAction(title: string, confirmLabel = 'Lanjutkan', danger = false): Promise<boolean> {
	return (await open({ title, confirmLabel, danger })) !== null;
}

/** Mengembalikan teks (boleh kosong), atau `null` bila dibatalkan. */
export function askText(title: string, defaultValue = '', confirmLabel = 'Simpan'): Promise<string | null> {
	return open({ title, confirmLabel, field: { label: 'Catatan', defaultValue } });
}

export function AskHost() {
	const [request, setRequest] = useState<Request | null>(null);
	const [visible, setVisible] = useState(false);
	const [text, setText] = useState('');

	useEffect(() => {
		show = (next) => {
			setRequest(next);
			setText(next.field?.defaultValue ?? '');
			setVisible(true);
		};

		return () => { show = null; };
	}, []);

	function finish(value: string | null) {
		setVisible(false);
		request?.done(value);
	}

	return (
		<Dialog open={visible} onOpenChange={(next) => { if (!next && visible) finish(null); }}>
			<DialogContent title={(request?.title ?? '').replace(/[:.]$/, '')} description={request?.description}>
				<form className="ax-form" onSubmit={(event) => { event.preventDefault(); finish(text); }}>
					{request?.field && <Textarea label={request.field.label} rows={3} value={text} onChange={(event) => setText(event.target.value)} autoFocus />}
					<div className="ax-actions ax-end">
						<Button type="button" variant="secondary" onClick={() => finish(null)}>Batal</Button>
						<Button type="submit" variant={request?.danger ? 'danger' : 'primary'} className={request?.danger ? undefined : 'ax-teal'}>{request?.confirmLabel}</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
