import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { Alert } from '@/components/arc/alert/alert';
import { Badge } from '@/components/arc/badge/badge';
import { Button } from '@/components/arc/button/button';
import { EmptyState } from '@/components/arc/empty-state/empty-state';
import { SearchField } from '@/components/arc/search-field/search-field';
import { Skeleton } from '@/components/arc/skeleton/skeleton';
import { Page, PageHead } from '@/components/page';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { normalizeWa } from '@/lib/business';

export function DirectoryPage() {
	const [rows, setRows] = useState<RecordModel[]>([]);
	const [products, setProducts] = useState<RecordModel[]>([]);
	const [query, setQuery] = useState('');
	const [loading, setLoading] = useState(true);
	const [failed, setFailed] = useState(false);

	function load() {
		setLoading(true);
		setFailed(false);
		Promise.all([
			pb.collection('public_business_profiles').getFullList({
				filter: "status = 'active' && consent_directory = true",
				sort: 'name',
				fields: 'id,slug,name,description,category,service_area,cover,whatsapp,is_demo,maps_url,shopee_url,instagram',
			}),
			pb.collection('public_catalog').getFullList({
				filter: "status = 'active'",
				fields: 'id,public_business_profile_id,name,category',
			}),
		])
			.then(([b, p]) => { setRows(b); setProducts(p); })
			.catch(() => setFailed(true))
			.finally(() => setLoading(false));
	}

	useEffect(() => { load(); }, []);

	const q = query.toLowerCase();
	const visible = rows.filter((row) => {
		const names = products.filter((p) => p.public_business_profile_id === row.id).map((p) => p.name + ' ' + p.category).join(' ');
		const blob = (row.name + ' ' + row.category + ' ' + row.service_area + ' ' + names).toLowerCase();
		return blob.includes(q);
	});

	return (
		<Page>
			<PageHead title="Usaha jamaah">
				Hanya usaha aktif yang disetujui admin dan dipilih sendiri oleh pemiliknya. Alamat dan nomor tidak ditampilkan tanpa persetujuan.
			</PageHead>
			<SearchField label="Cari nama, produk, kategori, atau wilayah" placeholder="Contoh: rempah, kecantikan, paranet" value={query} onValueChange={setQuery} />
			{loading && <Skeleton label="Memuat direktori" lines={4} />}
			{failed && (
				<>
					<Alert tone="danger" title="Direktori gagal dimuat">Periksa koneksi, lalu coba lagi.</Alert>
					<div><Button variant="secondary" onClick={load}>Muat ulang</Button></div>
				</>
			)}
			{!loading && !failed && visible.length === 0 && (
				<EmptyState title="Belum ada usaha yang cocok" description="Coba kata lain, atau jadilah yang pertama setelah profil usaha Anda disetujui." />
			)}
			<ul className="ax-grid">
				{visible.map((row) => {
					const cover = row.cover ? pb.files.getURL(row, row.cover) : '';
					const wa = normalizeWa(row.whatsapp || '');
					return (
						<li key={row.id}>
							<article className="ax-card">
								{cover && <img className="ax-cover" src={cover} alt="" loading="lazy" />}
								<div className="ax-row">
									<h2 className="ax-card-title">{row.name}</h2>
									{row.is_demo && <Badge>Demo</Badge>}
								</div>
								<p className="ax-muted">{row.category || 'Usaha jamaah'}, {row.service_area || 'wilayah menyusul'}</p>
								<div className="ax-actions">
									<Link className="ax-link-button primary" to={'/usaha/' + row.slug}>Buka website</Link>
									{wa && <a className="ax-link-button" href={'https://wa.me/' + wa} target="_blank" rel="noreferrer">WhatsApp</a>}
									{row.maps_url && <a className="ax-link-button" href={row.maps_url} target="_blank" rel="noreferrer">Google Maps</a>}
									{row.shopee_url && <a className="ax-link-button" href={row.shopee_url} target="_blank" rel="noreferrer">Marketplace</a>}
								</div>
							</article>
						</li>
					);
				})}
			</ul>
		</Page>
	);
}
