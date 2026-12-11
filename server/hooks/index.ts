import type { Row } from '../db.ts';
import type { HookCtx, Hooks } from '../model.ts';
import { badRequest, forbidden } from '../util.ts';
import { isAdmin } from '../rules.ts';
import { systemCount, systemCreate, systemFind, systemUpdate } from '../system.ts';
import { nowStamp } from '../util.ts';
import { sendVerificationEmail } from '../auth.ts';

const clearReview = (r: Row) => {
	r.admin_note = '';
	r.reviewed_by = null;
	r.reviewed_at = null;
};

// ---------- users
const PLACEMENT: Record<string, [string, number]> = {
	belum_ada_ide: ['cari_usaha', 10],
	punya_ide: ['cari_usaha', 25],
	sudah_mulai: ['cari_duit', 45],
	sudah_berjualan: ['cari_duit', 60],
	sudah_stabil: ['cari_tambahan', 78],
	sudah_punya_tim: ['cari_tambahan', 90],
};
const SEMINAR_SEATS = 40;

export const usersHooks: Hooks = {
	async beforeCreate({ record }) {
		const [stage, score] = PLACEMENT[String(record.business_condition)] ?? PLACEMENT.belum_ada_ide!;

		record.business_stage = stage;
		record.business_stage_score = score;

		const event = String(record.registration_event || '');

		if (event) {
			const filter = "`registration_event` = ? AND `role` <> 'admin' AND `is_demo` = 0";
			const total = await systemCount('users', filter, [event]);
			const taken = await systemCount('users', `${filter} AND \`seat_status\` = 'registered'`, [event]);

			record.registration_number = total + 1;
			record.seat_status = taken >= SEMINAR_SEATS ? 'waitlist' : 'registered';
		}

		record.role = 'participant';
		record.participant_status = 'pending';
		record.is_demo = false;
	},
	async afterCreate({ record }) {
		await ensureLevelProgress(String(record.id));
		if (!record.verified) await sendVerificationEmail(record);
	},
};

export async function ensureLevelProgress(ownerId: string): Promise<Row> {
	const [existing] = await systemFind('level_progress', '`owner` = ?', [ownerId]);

	return existing ?? systemCreate('level_progress', { owner: ownerId, current_level: 1, verification_status: 'not_submitted', profile_pct: 0 });
}

// ---------- businesses
const BLOCKED_SLUGS = ['admin', 'login', 'daftar', 'member', 'dashboard', 'belajar', 'usaha', 'api', 'www', 'masjidmuzaki', 'program', 'settings', 'profil-usaha', 'katalog-produk', 'website-saya', 'pengaturan', 'seminar', 'event', 'layanan', 'hubungi', 'jejaring', 'level', 'agenda'];

function checkSlug(slug: unknown) {
	const s = String(slug || '');

	if (!/^[a-z0-9-]+$/.test(s) || BLOCKED_SLUGS.includes(s)) throw badRequest('Alamat website tidak valid.', { slug: { code: 'validation_invalid_slug', message: 'Pakai huruf kecil, angka, dan tanda hubung. Alamat ini tidak boleh dipakai.' } });
}

export const businessesHooks: Hooks = {
	beforeCreate({ record }) {
		checkSlug(record.slug);
	},
	beforeUpdate({ record, existing }) {
		if (record.slug !== existing?.slug) checkSlug(record.slug);
	},
};

// ---------- event_registrations
async function syncEventCount(eventId: string) {
	if (!eventId) return;

	const n = await systemCount('event_registrations', "`event` = ? AND `status` <> 'cancelled' AND `status` <> 'waitlist'", [eventId]);

	await systemUpdate('events', eventId, { registered_count: n });
}

export const eventRegistrationsHooks: Hooks = {
	async beforeCreate({ auth, record }) {
		if (!isAdmin(auth)) {
			const eventId = String(record.event || '');
			const [ev] = await systemFind('events', '`id` = ?', [eventId]);
			const capacity = Number(ev?.capacity ?? 0);
			const active = await systemCount('event_registrations', "`event` = ? AND `status` <> 'cancelled' AND `status` <> 'waitlist'", [eventId]);

			record.status = capacity > 0 && active >= capacity ? 'waitlist' : 'registered';
			record.evidence_status = 'not_submitted';
			record.evidence_note = '';
			record.admin_note = '';
			record.reviewed_by = null;
			record.checked_in_at = '';
			record.evidence_submitted_at = '';
			record.evidence_reviewed_at = '';
		}

		if (!record.registered_at) record.registered_at = nowStamp();
	},
	async afterCreate({ record }) {
		await syncEventCount(String(record.event));
	},
	beforeUpdate({ auth, record, existing }) {
		if (isAdmin(auth) || !existing) return;

		// Peserta hanya boleh membatalkan atau mengunggah bukti.
		if (record.status !== existing.status && record.status !== 'cancelled') record.status = existing.status || 'registered';

		record.admin_note = existing.admin_note;
		record.reviewed_by = existing.reviewed_by;
		record.checked_in_at = existing.checked_in_at;
		record.evidence_reviewed_at = existing.evidence_reviewed_at;
		record.evidence_status = existing.evidence_status;
		record.event = existing.event;
		record.owner = existing.owner;

		const hasEvidence = !!record.evidence;
		const newEvidence = hasEvidence && record.evidence !== existing.evidence;

		if (newEvidence && existing.evidence_status !== 'approved') {
			record.evidence_status = 'pending';
			record.evidence_submitted_at = nowStamp();
		}
	},
	async afterUpdate({ record }) {
		const status = String(record.status);

		if (record.evidence_status === 'approved' && status !== 'cancelled' && status !== 'waitlist' && status !== 'completed') {
			await systemUpdate('event_registrations', String(record.id), {
				status: 'completed',
				evidence_reviewed_at: record.evidence_reviewed_at || nowStamp(),
			});
		}

		await syncEventCount(String(record.event));
	},
	async afterDelete({ record }) {
		await syncEventCount(String(record.event));
	},
};

// ---------- level_verifications
export const levelVerificationsHooks: Hooks = {
	beforeCreate({ auth, record }) {
		if (!isAdmin(auth)) {
			record.status = 'pending';
			clearReview(record);
		}
	},
	async afterCreate({ record }) {
		const prog = await ensureLevelProgress(String(record.owner));

		await systemUpdate('level_progress', String(prog.id), { verification_status: 'pending', submitted_at: record.submitted_at || nowStamp() });
	},
	async afterUpdate({ record }) {
		const owner = String(record.owner);
		const prog = await ensureLevelProgress(owner);
		const from = Number(prog.current_level || 1);
		const target = Number(record.target_level || 0);
		const note = String(record.admin_note || '');
		const by = (record.reviewed_by as string | null) || null;
		const history = (action: string, to: number) => systemCreate('level_history', { owner, from_level: from, to_level: to, action, note, changed_by: by });

		if (record.status === 'approved') {
			await systemUpdate('level_progress', String(prog.id), { current_level: target, verification_status: 'not_submitted', admin_note: note });
			await history('advanced', target);
		} else if (record.status === 'rejected') {
			await systemUpdate('level_progress', String(prog.id), { verification_status: 'rejected', admin_note: note });
			await history('rejected', from);
		} else if (record.status === 'pending') {
			await systemUpdate('level_progress', String(prog.id), { verification_status: 'pending', submitted_at: record.submitted_at || nowStamp() });
		}
	},
};

// ---------- service_requests, publication_reviews, support_tickets
export const serviceRequestsHooks: Hooks = {
	beforeCreate({ auth, record }) {
		if (isAdmin(auth)) return;
		record.status = 'submitted';
		record.admin_note = '';
		record.mentor = null;
		record.reviewed_by = null;
		record.scheduled_at = '';
		record.completed_at = '';
	},
};

export const publicationReviewsHooks: Hooks = {
	beforeCreate({ auth, record }) {
		if (isAdmin(auth)) return;
		record.status = 'submitted';
		clearReview(record);
	},
};

export const supportTicketsHooks: Hooks = {
	beforeCreate({ auth, record }) {
		if (auth && !record.owner) record.owner = auth.id;
		if (!isAdmin(auth)) {
			record.owner = auth?.id ?? null;
			record.status = 'baru';
			if (!record.priority) record.priority = 'normal';
			record.assigned_to = null;
			record.admin_note = '';
			record.closed_at = '';
		}
	},
};

// ---------- lesson_submissions
const PARTICIPANT_STEPS: Record<string, string[]> = {
	not_started: ['in_progress'],
	in_progress: ['in_progress', 'awaiting_review'],
	needs_revision: ['in_progress', 'awaiting_review'],
};
const ADMIN_STEPS: Record<string, string[]> = {
	awaiting_review: ['approved', 'needs_revision'],
	approved: ['needs_revision'],
	in_progress: ['in_progress', 'awaiting_review'],
	needs_revision: ['in_progress', 'awaiting_review'],
};

export const lessonSubmissionsHooks: Hooks = {
	beforeCreate({ auth, record }) {
		if (!auth) throw badRequest('Login diperlukan untuk menyimpan pekerjaan.');

		const status = String(record.status || 'in_progress');

		if (!isAdmin(auth) && status !== 'in_progress') throw badRequest('Status awal tidak valid.');
		if (status === 'approved') throw badRequest('Tidak dapat menyetujui pekerjaan saat membuat.');
		if (!record.status) record.status = 'in_progress';
		if (!isAdmin(auth)) clearReview(record);
	},
	beforeUpdate({ auth, record, existing }) {
		if (!auth) throw badRequest('Login diperlukan.');
		if (!existing) return;

		const admin = isAdmin(auth);

		record.module = existing.module;
		record.lesson = existing.lesson;
		record.owner = existing.owner;

		const oldStatus = String(existing.status || 'in_progress');
		const newStatus = String(record.status || oldStatus);

		if (newStatus !== oldStatus) {
			const allowed = (admin ? ADMIN_STEPS : PARTICIPANT_STEPS)[oldStatus] ?? [];

			if (!allowed.includes(newStatus)) throw badRequest(`Transisi status tidak diizinkan: ${oldStatus} ke ${newStatus}.`);
		}

		if (!admin && (oldStatus === 'awaiting_review' || oldStatus === 'approved')) {
			record.worksheet = existing.worksheet;
			record.evidence = existing.evidence;
			record.status = oldStatus;
		}

		if (!admin) {
			record.admin_note = existing.admin_note || '';
			record.reviewed_by = existing.reviewed_by || null;
			record.reviewed_at = existing.reviewed_at || '';
		}
	},
	beforeDelete({ auth, record }) {
		if (!auth) throw badRequest('Login diperlukan.');
		if (isAdmin(auth)) return;
		if (record.status === 'awaiting_review' || record.status === 'approved') throw badRequest('Tidak dapat menghapus pekerjaan yang sudah dikirim atau disetujui.');
	},
};

// ---------- product_finance
export const productFinanceHooks: Hooks = {
	async beforeCreate({ auth, record }) {
		if (!auth) throw badRequest('Login diperlukan untuk menyimpan data keuangan.');
		if (!record.product_id) throw badRequest('product_id wajib diisi.');

		const [product] = await systemFind('catalog', '`id` = ?', [record.product_id]);

		if (!product) throw badRequest('Produk tidak ditemukan.');
		if (product.owner !== auth.id) throw badRequest('Produk ini bukan milik Anda.');

		record.owner = auth.id;

		const [biz] = await systemFind('businesses', '`owner` = ?', [auth.id]);

		if (biz) record.business_id = biz.id;
	},
	beforeUpdate({ auth, existing }: HookCtx) {
		if (!auth) throw badRequest('Login diperlukan.');
		if (existing?.owner !== auth.id && !isAdmin(auth)) throw forbidden('Bukan pemilik data keuangan ini.');
	},
};
