import { confirmAction } from '@/components/ask';
import { Button } from '@/components/arc/button/button';
import { useEffect, useState } from 'react';
import type { RecordModel } from 'pocketbase';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { modules } from '@/data/modules';

const allLessonOptions = modules.flatMap((m) =>
	m.lessons.map((l) => ({ module: m.slug, lesson: l.slug, label: m.title + ', ' + l.title })),
);

export function VideoManager() {
	const [videos, setVideos] = useState<RecordModel[]>([]);
	const [editing, setEditing] = useState<RecordModel | null>(null);
	const [open, setOpen] = useState(false);
	const [message, setMessage] = useState('');
	const [busy, setBusy] = useState(false);

	useEffect(() => {
		pb.collection('lesson_videos').getFullList({ sort: 'module,lesson' })
			.then(setVideos)
			.catch(() => setMessage('Data video belum dapat dimuat.'));
	}, []);

	async function save(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setBusy(true);
		setMessage('');
		const f = new FormData(e.currentTarget);
		const data = {
			module: String(f.get('module')),
			lesson: String(f.get('lesson')),
			title: String(f.get('title') || ''),
			url: String(f.get('url') || ''),
			channel: String(f.get('channel') || ''),
			duration: String(f.get('duration') || ''),
			visible: f.get('visible') === 'on',
			kind: String(f.get('kind') || 'primary'),
			summary: String(f.get('summary') || ''),
			highlights: String(f.get('highlights') || ''),
			practice_task: String(f.get('practice_task') || ''),
			sort_order: Number(f.get('sort_order') || 0),
		};
		try {
			if (editing) {
				const r = await pb.collection('lesson_videos').update(editing.id, data);
				setVideos((prev) => prev.map((v) => (v.id === r.id ? r : v)));
			} else {
				const r = await pb.collection('lesson_videos').create(data);
				setVideos((prev) => [...prev, r]);
			}
			setOpen(false);
			setMessage('Video tersimpan.');
		} catch {
			setMessage('Gagal menyimpan. Pastikan kombinasi modul + pelajaran unik.');
		} finally {
			setBusy(false);
		}
	}

	return (
		<>
			<h1>Video Pelajaran</h1>
			<p>Kelola video YouTube pendamping untuk setiap pelajaran. Jika video belum diisi, peserta melihat "Video pendamping sedang disiapkan."</p>
			<div className="toolbar">
				<Button className="ax-teal" onClick={() => { setEditing(null); setOpen(true); }}>+ Tambah video</Button>
			</div>
			{message && <p className="notice" role="status">{message}</p>}
			{open && (
				<form className="panel" key={editing?.id ?? 'new'} onSubmit={save}>
					<h2>{editing ? 'Edit video' : 'Tambah video'}</h2>
					<label className="field">Pelajaran
						<select name="lesson" defaultValue={editing?.lesson ?? ''} onChange={(e) => {
							const opt = allLessonOptions.find((o) => o.lesson === e.target.value);
							if (opt) {
								const modInput = e.currentTarget.form?.querySelector('[name=module]') as HTMLSelectElement | null;
								if (modInput) modInput.value = opt.module;
							}
						}}>
							<option value="">Pilih pelajaran…</option>
							{allLessonOptions.map((o) => <option key={o.module + o.lesson} value={o.lesson}>{o.label}</option>)}
						</select>
					</label>
					<input type="hidden" name="module" defaultValue={editing?.module ?? ''} />
					<label className="field">Jenis
						<select name="kind" defaultValue={editing?.kind || 'primary'}>
							<option value="primary">Video utama</option>
							<option value="extra">Video tambahan</option>
						</select>
					</label>
					<label className="field">Ringkasan<textarea name="summary" defaultValue={editing?.summary ?? ''} /></label>
					<label className="field">Hal penting<textarea name="highlights" defaultValue={editing?.highlights ?? ''} /></label>
					<label className="field">Tugas praktik<textarea name="practice_task" defaultValue={editing?.practice_task ?? ''} /></label>
					<label className="field">Urutan<input name="sort_order" type="number" defaultValue={editing?.sort_order ?? 0} /></label>
					<div className="field-grid">
						<label className="field">Judul video<input name="title" defaultValue={editing?.title ?? ''} /></label>
						<label className="field">URL YouTube<input name="url" type="url" defaultValue={editing?.url ?? ''} placeholder="https://youtube.com/watch?v=…" /></label>
						<label className="field">Nama channel<input name="channel" defaultValue={editing?.channel ?? ''} /></label>
						<label className="field">Durasi<input name="duration" defaultValue={editing?.duration ?? ''} placeholder="contoh: 8 menit" /></label>
					</div>
					<label className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
						<input type="checkbox" name="visible" defaultChecked={editing?.visible ?? true} /> Tampilkan video kepada peserta
					</label>
					<div className="toolbar">
						<Button className="ax-teal" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan video'}</Button>
						<Button variant="secondary" size="sm" type="button" onClick={() => setOpen(false)}>Batal</Button>
					</div>
				</form>
			)}
			<div className="panel">
				<div className="table-wrap">
					<table>
						<thead><tr><th>Pelajaran</th><th>Judul</th><th>URL</th><th>Channel</th><th>Tampil</th><th>Tindakan</th></tr></thead>
						<tbody>
							{videos.map((v) => {
								const opt = allLessonOptions.find((o) => o.module === v.module && o.lesson === v.lesson);
								return (
									<tr key={v.id}>
										<td>{opt?.label || v.module + '/' + v.lesson}</td>
										<td>{v.title || '-'}</td>
										<td>{v.url ? <a href={v.url} target="_blank" rel="noreferrer">Buka ↗</a> : '-'}</td>
										<td>{v.channel || '-'}</td>
										<td>{v.visible ? 'Ya' : 'Sembunyi'}</td>
										<td>
											<Button variant="secondary" size="sm" onClick={() => { setEditing(v); setOpen(true); }}>Edit</Button>
											<Button variant="secondary" size="sm" onClick={async () => {
												if (!await confirmAction('Hapus video ini?', 'Hapus video', true)) return;
												try { await pb.collection('lesson_videos').delete(v.id); setVideos((prev) => prev.filter((x) => x.id !== v.id)); }
												catch { setMessage('Gagal menghapus.'); }
											}}>Hapus</Button>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
				{videos.length === 0 && <p>Belum ada video. Tambahkan video pendamping untuk pelajaran.</p>}
			</div>
		</>
	);
}
