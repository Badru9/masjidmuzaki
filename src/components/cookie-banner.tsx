import { Button } from '@/components/arc/button/button';
import { Checkbox } from '@/components/arc/checkbox/checkbox';
import { useCookieBanner } from '@/hooks/use-cookie-banner';

export function CookieBanner() {
	const banner = useCookieBanner();
	if (!banner.isOpen) return null;

	return (
		<section className="ax-cookie" role="dialog" aria-label="Pengaturan cookie">
			<div className="ax-form">
				<h2>Cookie di situs ini</h2>
				<p>Cookie yang diperlukan selalu aktif agar situs berjalan. Statistik kunjungan, iklan, dan analitik platform hanya aktif jika Anda mengizinkan.</p>
				{banner.isCustomizing && (
					<fieldset className="ax-form">
						<legend className="ax-muted">Pilih yang diizinkan</legend>
						<Checkbox label="Analitik" description="Statistik pengunjung situs ini." checked={banner.choices.analytics} onCheckedChange={(v) => banner.setChoice('analytics', v === true)} />
						<Checkbox label="Pemasaran" description="Pengukuran iklan dan iklan yang dipersonalisasi." checked={banner.choices.marketing} onCheckedChange={(v) => banner.setChoice('marketing', v === true)} />
						<Checkbox label="Analitik platform" description="Hostinger memakai Amplitude untuk memperbaiki toko dan checkout, tanpa mengidentifikasi pengunjung secara langsung." checked={banner.choices.platformAnalytics} onCheckedChange={(v) => banner.setChoice('platformAnalytics', v === true)} />
					</fieldset>
				)}
				<div className="ax-actions">
					<Button variant="secondary" onClick={banner.rejectOptional}>Tolak opsional</Button>
					{banner.isCustomizing
						? <Button variant="secondary" onClick={banner.saveChoices}>Simpan pilihan</Button>
						: <Button variant="secondary" onClick={banner.customize}>Atur sendiri</Button>}
					<Button className="ax-teal" onClick={banner.acceptAll}>Terima semua</Button>
				</div>
			</div>
		</section>
	);
}
