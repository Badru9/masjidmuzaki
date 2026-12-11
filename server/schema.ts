import { type Collection, type Rules, parseField } from './model.ts';
import { env } from './env.ts';
import { register } from './registry.ts';
import {
	admin, authed, changed, isAdmin, isOwner, no, ownerCreate, ownerOrAdminRow, readAdmin, readAll, readAuthed,
	readNone, readOwnerOnly, readOwnerOrAdmin, yes,
} from './rules.ts';
import {
	businessesHooks, eventRegistrationsHooks, lessonSubmissionsHooks, levelVerificationsHooks, productFinanceHooks,
	publicationReviewsHooks, serviceRequestsHooks, supportTicketsHooks, usersHooks,
} from './hooks/index.ts';

/** Membuat koleksi dari daftar field ringkas. Lihat `parseField` untuk penulisannya. */
function define(
	name: string,
	fields: Record<string, string>,
	opts: Partial<Omit<Collection, 'name' | 'fields'>> & { rules: Rules },
): Collection {
	return {
		name,
		auth: false,
		unique: [],
		index: [],
		hooks: {},
		...opts,
		fields: Object.entries(fields).map(([n, spec]) => parseField(n, spec)),
	};
}

const ownerOnly = ({ auth, existing }: { auth: Parameters<typeof isOwner>[0]; existing?: Record<string, unknown> }) => isOwner(auth, existing);
const owner = (c: Parameters<typeof ownerOnly>[0]) => ownerOnly(c);

const ownerRules = (extra: Partial<Rules> = {}): Rules => ({
	read: readOwnerOrAdmin,
	create: ownerCreate,
	update: (c) => owner(c) && !changed(c, 'owner'),
	delete: owner,
	...extra,
});

const TEXT_STATUS = 'select:draft|completed';

export const users = define('users', {
	email: 'email required short',
	verified: 'bool',
	name: 'text',
	avatar: 'file',
	phone: 'text',
	mosque_or_community: 'text',
	role: 'select:admin|participant|mentor',
	participant_status: 'select:pending|active|inactive|graduated',
	is_demo: 'bool',
	city: 'text',
	consent_data_use: 'bool',
	occupation: 'text',
	business_condition: 'select:belum_ada_ide|punya_ide|sudah_mulai|sudah_berjualan|sudah_stabil|sudah_punya_tim',
	business_stage: 'select:cari_usaha|cari_duit|cari_tambahan',
	business_stage_score: 'number',
	business_idea: 'text',
	average_monthly_revenue: 'select:belum_ada|lt_1m|1_5m|5_20m|20_100m|gt_100m',
	sales_channels: 'multiselect:offline|whatsapp|google_maps|instagram|shopee|tiktok|website|lainnya',
	learning_goal: 'text',
	attendance_commitment: 'bool',
	consent_program: 'bool',
	referral_source: 'select:jamaah_masjid|whatsapp|instagram|teman|komunitas|lainnya',
	registration_event: 'text',
	seat_status: 'select:registered|waitlist',
	registration_number: 'number',
}, {
	auth: true,
	unique: [['email']],
	hooks: usersHooks,
	rules: {
		read: (auth) => (!auth ? 'none' : isAdmin(auth) ? 'all' : { sql: '`id` = ?', params: [auth.id] }),
		// Pendaftaran lewat WhatsApp: pengunjung tidak bisa membuat akun sendiri kecuali PUBLIC_SIGNUP=1.
		create: ({ auth, body }) =>
			isAdmin(auth)
			|| (env.publicSignup
				&& (!('role' in body) || body.role === 'participant')
				&& (!('participant_status' in body) || body.participant_status === 'pending')
				&& (!('is_demo' in body) || body.is_demo === false)),
		update: (c) => isAdmin(c.auth) || (!!c.auth && c.auth.id === c.existing?.id && !changed(c, 'role') && !changed(c, 'participant_status') && !changed(c, 'is_demo')),
		delete: (c) => !!c.auth && c.auth.id === c.existing?.id,
	},
});

export const businesses = define('businesses', {
	owner: 'rel required',
	name: 'text', description: 'text', whatsapp: 'text', address: 'text', mainProduct: 'text', target: 'text', hours: 'text',
	social: 'text url', google: 'text url', ownerName: 'text',
	slug: 'text required short',
	business_model: 'select:own_product|reseller|dropship|affiliate|service',
	city: 'text', province: 'text', service_area: 'text', email: 'email',
	instagram: 'text url:instagram', tiktok: 'text url:tiktok', shopee_url: 'text url:shopee',
	logo: 'file', cover: 'file',
	website_status: 'select:incomplete|ready|published|suspended',
	publication_status: 'select:draft|submitted|approved|rejected',
	published_at: 'date',
	category: 'text', google_name: 'text', verification_note: 'text', public_address: 'text',
	consent_whatsapp: 'bool', consent_maps: 'bool', consent_address: 'bool', consent_directory: 'bool',
	is_demo: 'bool', archived: 'bool', directory_hidden: 'bool', first_offer: 'bool', first_sale: 'bool',
	google_status: 'select:belum_dimulai|disiapkan|diajukan|menunggu_verifikasi|aktif|belum_memenuhi_syarat',
	maps_url: 'text url:maps',
	hero_title: 'text', hero_description: 'text', hero_image: 'text url', logo_url: 'text url',
	primary_color: 'text', about: 'text', advantages: 'json', faq: 'json', testimonials: 'json',
	facebook: 'text url:facebook', youtube: 'text url:youtube',
}, {
	unique: [['slug'], ['owner']],
	hooks: businessesHooks,
	rules: {
		read: readOwnerOrAdmin,
		create: ownerCreate,
		update: (c) => isAdmin(c.auth) || (owner(c)
			&& !changed(c, 'owner') && !changed(c, 'website_status') && !changed(c, 'published_at')
			&& (!changed(c, 'publication_status') || c.body.publication_status === 'submitted' || c.body.publication_status === 'draft')),
		delete: owner,
	},
});

export const catalog = define('catalog', {
	owner: 'rel required',
	sku: 'text short', name: 'text', category: 'text', description: 'text',
	photo: 'text url', photos: 'text', whatsapp: 'text', shopee: 'text url:shopee', tiktok: 'text url:tiktok',
	price: 'number', promo: 'number', weight: 'number', stock: 'number', active: 'bool',
	product_status: 'select:draft|active|inactive|out_of_stock',
	sort_order: 'number', short_description: 'text', full_description: 'text', whatsapp_message: 'text',
	variant_name: 'text', variant_value: 'text', marketplace_other: 'text', notes: 'text',
	photo_2: 'text url', photo_3: 'text url', photo_4: 'text url',
	is_demo: 'bool', photo_consent: 'bool', image_main: 'file', image_extra: 'files',
}, {
	unique: [['owner', 'sku']],
	rules: { read: readOwnerOrAdmin, create: ownerCreate, update: (c) => owner(c) && !changed(c, 'owner'), delete: owner },
});

export const catalogAudits = define('catalog_audits', {
	owner: 'rel required', action: 'text required', summary: 'text', row_count: 'number',
}, { rules: { read: readOwnerOrAdmin, create: ownerCreate, update: no, delete: admin } });

export const contactSettings = define('contact_settings', {
	secretariat_name: 'text', address: 'text', maps_url: 'text url:maps', whatsapp: 'text', email: 'email',
	service_hours: 'text', instagram: 'text', tiktok: 'text', facebook: 'text', notes: 'text',
}, { rules: { read: readAll, create: admin, update: admin, delete: admin } });

export const events = define('events', {
	owner: 'rel required', name: 'text required', slug: 'text required short',
	category: 'select:mabit-cuan|klinik-mulai-jual|klinik-rumah-digital|workshop-marketplace|workshop-ai-seller|bedah-usaha|klinik-keuangan-legal|temu-usaha|bazar-uji-pasar|wisuda-naik-level',
	status: 'select:draft|published|ongoing|completed|cancelled',
	target_level: 'select:1|2|3|all',
	description: 'text', photo: 'file', start_at: 'date', end_at: 'date', location: 'text', maps_url: 'text url:maps',
	is_online: 'bool', mentor_name: 'text', mentor: 'rel', target_participants: 'text', takeaways: 'text',
	capacity: 'number', registered_count: 'number', pricing_type: 'select:free|paid|barter', price: 'number',
	organizer: 'text', announcement: 'text',
}, {
	unique: [['slug']],
	rules: {
		read: (auth) => (isAdmin(auth) ? 'all' : { sql: "`status` = 'published'", params: [] }),
		create: admin, update: admin, delete: admin,
	},
});

export const eventRegistrations = define('event_registrations', {
	owner: 'rel required', event: 'rel required',
	status: 'select:registered|confirmed|checked_in|cancelled|waitlist|no_show|completed',
	evidence: 'file protected', evidence_status: 'select:not_submitted|pending|approved|rejected',
	evidence_note: 'text', admin_note: 'text', reviewed_by: 'rel',
	registered_at: 'date', checked_in_at: 'date', evidence_submitted_at: 'date', evidence_reviewed_at: 'date',
}, {
	unique: [['owner', 'event']],
	hooks: eventRegistrationsHooks,
	rules: { read: readOwnerOrAdmin, create: ownerCreate, update: ownerOrAdminRow, delete: ownerOrAdminRow },
});

export const learning = define('learning', {
	owner: 'rel required', module: 'text short', worksheet: 'text', done: 'bool',
}, { unique: [['owner', 'module']], rules: { ...ownerRules(), read: readOwnerOnly } });

export const learningProgress = define('learning_progress', {
	owner: 'rel required', module: 'text required short', step: 'number required', done: 'bool', completed_at: 'date',
}, { unique: [['owner', 'module', 'step']], rules: ownerRules() });

export const lessonSubmissions = define('lesson_submissions', {
	owner: 'rel required', module: 'text required short', lesson: 'text required short', worksheet: 'text',
	evidence: 'file protected', status: 'select:not_started|in_progress|awaiting_review|needs_revision|approved',
	admin_note: 'text', reviewed_by: 'rel', submitted_at: 'date', reviewed_at: 'date',
}, {
	unique: [['owner', 'module', 'lesson']],
	hooks: lessonSubmissionsHooks,
	rules: { read: readOwnerOrAdmin, create: ownerCreate, update: (c) => isAdmin(c.auth) || (owner(c) && !changed(c, 'owner')), delete: owner },
});

export const lessonVideos = define('lesson_videos', {
	module: 'text required short', lesson: 'text required short', title: 'text', url: 'text url', channel: 'text',
	duration: 'text', visible: 'bool', kind: 'select:primary|extra', summary: 'text', highlights: 'text',
	practice_task: 'text', sort_order: 'number',
}, { unique: [['module', 'lesson', 'kind']], rules: { read: readAuthed, create: admin, update: admin, delete: admin } });

export const levelHistory = define('level_history', {
	owner: 'rel required', from_level: 'number', to_level: 'number', action: 'select:advanced|rejected|reset required',
	note: 'text', changed_by: 'rel',
}, { rules: { read: readOwnerOrAdmin, create: no, update: no, delete: no } });

export const levelProgress = define('level_progress', {
	owner: 'rel required', current_level: 'number', verification_status: 'select:not_submitted|pending|approved|rejected',
	profile_pct: 'number', admin_note: 'text', submitted_at: 'date',
}, { unique: [['owner']], rules: { read: readOwnerOrAdmin, create: no, update: admin, delete: no } });

export const levelVerifications = define('level_verifications', {
	owner: 'rel required', target_level: 'number required', status: 'select:pending|approved|rejected required',
	evidence: 'file protected', participant_note: 'text', admin_note: 'text', reviewed_by: 'rel',
	submitted_at: 'date', reviewed_at: 'date',
}, { hooks: levelVerificationsHooks, rules: { read: readOwnerOrAdmin, create: ownerCreate, update: admin, delete: admin } });

export const mosqueNetwork = define('mosque_network', {
	city: 'text required', mosque_name: 'text required', address: 'text', maps_url: 'text url:maps',
	coordinator_name: 'text', coordinator_phone: 'text', participant_count: 'number', active_batch: 'text',
	upcoming_events: 'text', business_count: 'number',
	verification_status: 'select:unverified|verified|rejected required', notes: 'text',
}, {
	rules: {
		read: (auth) => (isAdmin(auth) ? 'all' : { sql: "`verification_status` = 'verified'", params: [] }),
		create: admin, update: admin, delete: admin,
	},
});

export const productFinance = define('product_finance', {
	owner: 'rel required', product_id: 'rel required', business_id: 'rel', cost_price: 'number', packaging_cost: 'number',
	marketplace_fee: 'number', promotion_cost: 'number', shipping_subsidy: 'number', return_reserve: 'number',
}, {
	unique: [['product_id']],
	hooks: productFinanceHooks,
	rules: {
		read: readOwnerOrAdmin,
		create: authed,
		update: (c) => isAdmin(c.auth) || (owner(c) && !changed(c, 'product_id') && !changed(c, 'owner') && !changed(c, 'business_id')),
		delete: ownerOrAdminRow,
	},
});

export const publicationReviews = define('publication_reviews', {
	owner: 'rel required', business: 'rel required', submitted_by: 'rel', reviewed_by: 'rel',
	status: 'select:submitted|approved|revision_required|rejected required', admin_note: 'text',
	submitted_at: 'date', reviewed_at: 'date',
}, {
	hooks: publicationReviewsHooks,
	rules: {
		read: readOwnerOrAdmin,
		create: (c) => ownerCreate(c) && (!('status' in c.body) || c.body.status === 'submitted')
			&& !('reviewed_by' in c.body) && !('reviewed_at' in c.body) && !('admin_note' in c.body),
		update: admin,
		delete: admin,
	},
});

export const serviceRequests = define('service_requests', {
	owner: 'rel required', service: 'text required short', service_name: 'text',
	status: 'select:submitted|reviewed|needs_data|scheduled|in_progress|completed|rejected required',
	target_level: 'text', problem: 'text', participant_note: 'text', admin_note: 'text',
	mentor: 'rel', reviewed_by: 'rel', scheduled_at: 'date', completed_at: 'date',
}, {
	hooks: serviceRequestsHooks,
	rules: {
		read: (auth) => (!auth ? 'none' : isAdmin(auth) ? 'all' : { sql: '(`owner` = ? OR `mentor` = ?)', params: [auth.id, auth.id] }),
		create: ownerCreate,
		update: admin,
		delete: ownerOrAdminRow,
	},
});

export const supportTickets = define('support_tickets', {
	owner: 'rel',
	category: 'select:pendaftaran-peserta|kendala-akun|materi-tugas|website-usaha|google-maps|katalog-marketplace|pengajuan-layanan|event|menjadi-mentor|menjadi-mitra|kerja-sama-masjid|sponsorship|pengaduan|lainnya required',
	subject: 'text required', message: 'text required', contact_name: 'text', contact_email: 'email', contact_phone: 'text',
	status: 'select:baru|diperiksa|perlu_info|ditugaskan|selesai|ditutup',
	priority: 'select:normal|tinggi|mendesak', assigned_to: 'rel', admin_note: 'text', participant_note: 'text', closed_at: 'date',
}, {
	hooks: supportTicketsHooks,
	rules: {
		read: (auth) => (!auth ? 'none' : isAdmin(auth) ? 'all' : { sql: '(`owner` = ? OR `assigned_to` = ?)', params: [auth.id, auth.id] }),
		create: yes,
		update: admin,
		delete: admin,
	},
});

export const videoReports = define('video_reports', {
	owner: 'rel required', module: 'text required short', lesson: 'text required short', note: 'text',
}, { rules: { read: readOwnerOrAdmin, create: ownerCreate, update: admin, delete: admin } });

export const worksheets = define('worksheets', {
	owner: 'rel required', module: 'text required short', type: 'text', data: 'json', status: TEXT_STATUS,
}, { unique: [['owner', 'module']], rules: { ...ownerRules(), read: readOwnerOnly } });

/** Profil usaha publik: hanya usaha yang terbit, disetujui, dan mengizinkan tampil di direktori. */
export const publicBusinessProfiles = define('public_business_profiles', {
	business_id: 'rel', slug: 'text', name: 'text', description: 'text', category: 'text', service_area: 'text',
	main_product: 'text', hours: 'text', logo: 'file', cover: 'file', is_demo: 'bool', status: 'text',
	whatsapp: 'text', maps_url: 'text', public_address: 'text', instagram: 'text', tiktok: 'text', shopee_url: 'text',
	consent_directory: 'bool', hero_title: 'text', hero_description: 'text', hero_image: 'text', logo_url: 'text',
	primary_color: 'text', about: 'text', advantages: 'json', faq: 'json', testimonials: 'json', facebook: 'text', youtube: 'text',
}, {
	fileSource: 'businesses',
	view: `SELECT b.id AS id, b.created AS created, b.updated AS updated, b.id AS business_id, b.slug AS slug, b.name AS name,
		b.description AS description, b.category AS category, b.service_area AS service_area, b.mainProduct AS main_product,
		b.hours AS hours, b.logo AS logo, b.cover AS cover, b.is_demo AS is_demo, 'active' AS status,
		CASE WHEN b.consent_whatsapp = 1 THEN b.whatsapp ELSE '' END AS whatsapp,
		CASE WHEN b.consent_maps = 1 THEN b.maps_url ELSE '' END AS maps_url,
		CASE WHEN b.consent_address = 1 THEN b.public_address ELSE '' END AS public_address,
		b.instagram AS instagram, b.tiktok AS tiktok, b.shopee_url AS shopee_url, b.consent_directory AS consent_directory,
		b.hero_title AS hero_title, b.hero_description AS hero_description, b.hero_image AS hero_image, b.logo_url AS logo_url,
		b.primary_color AS primary_color, b.about AS about, b.advantages AS advantages, b.faq AS faq,
		b.testimonials AS testimonials, b.facebook AS facebook, b.youtube AS youtube
		FROM businesses b
		WHERE b.website_status = 'published' AND b.publication_status = 'approved' AND b.consent_directory = 1`,
	rules: { read: readAll, create: no, update: no, delete: no },
});

/** Produk publik: produk aktif milik usaha yang tampil di direktori. */
export const publicCatalog = define('public_catalog', {
	public_business_profile_id: 'rel', sku: 'text', name: 'text', short_description: 'text', full_description: 'text',
	category: 'text', price: 'number', promo: 'number', photo: 'text', image_main: 'file', variant_name: 'text',
	variant_value: 'text', whatsapp: 'text', shopee: 'text', tiktok: 'text', whatsapp_message: 'text',
	out_of_stock: 'bool', status: 'text', sort_order: 'number',
}, {
	fileSource: 'catalog',
	view: `SELECT c.id AS id, c.created AS created, c.updated AS updated, b.id AS public_business_profile_id, c.sku AS sku,
		c.name AS name, c.short_description AS short_description, c.full_description AS full_description,
		c.category AS category, c.price AS price, c.promo AS promo, c.photo AS photo, c.image_main AS image_main,
		c.variant_name AS variant_name, c.variant_value AS variant_value, c.whatsapp AS whatsapp, c.shopee AS shopee,
		c.tiktok AS tiktok, c.whatsapp_message AS whatsapp_message,
		CASE WHEN c.product_status = 'out_of_stock' OR COALESCE(c.stock, 0) <= 0 THEN 1 ELSE 0 END AS out_of_stock,
		'active' AS status, c.sort_order AS sort_order
		FROM catalog c JOIN businesses b ON b.owner = c.owner
		WHERE c.product_status = 'active' AND b.website_status = 'published'
		AND b.publication_status = 'approved' AND b.consent_directory = 1`,
	rules: { read: readAll, create: no, update: no, delete: no },
});

export const collections: Collection[] = [
	users, businesses, catalog, catalogAudits, contactSettings, events, eventRegistrations, learning, learningProgress,
	lessonSubmissions, lessonVideos, levelHistory, levelProgress, levelVerifications, mosqueNetwork, productFinance,
	publicationReviews, serviceRequests, supportTickets, videoReports, worksheets, publicBusinessProfiles, publicCatalog,
];

register(collections);
void readNone;
void readAdmin;
