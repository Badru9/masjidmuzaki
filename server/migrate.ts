import { type Row, exec, query } from './db.ts';
import { env } from './env.ts';
import type { Collection, Field } from './model.ts';
import { allCollections } from './registry.ts';
import { hashPassword } from './password.ts';
import { ensureLevelProgress } from './hooks/index.ts';
import { systemCreate } from './system.ts';
import { uniqueName } from './records.ts';
import { nowStamp } from './util.ts';

function columnType(f: Field): string {
	if (f.multi || f.kind === 'json') return 'TEXT';

	switch (f.kind) {
		case 'number': return 'DOUBLE';
		case 'bool': return 'TINYINT(1)';
		case 'date': return 'VARCHAR(32)';
		case 'select': return 'VARCHAR(64)';
		case 'relation': return 'VARCHAR(15)';
		case 'email': return 'VARCHAR(255)';
		case 'file': return 'VARCHAR(255)';
		default: return f.short ? 'VARCHAR(255)' : 'TEXT';
	}
}

const q = (s: string) => '`' + s + '`';

function createTableSql(col: Collection): string {
	const lines = [
		'`id` VARCHAR(15) NOT NULL',
		'`created` VARCHAR(32) NOT NULL DEFAULT \'\'',
		'`updated` VARCHAR(32) NOT NULL DEFAULT \'\'',
		...col.fields.map((f) => `${q(f.name)} ${columnType(f)} NULL`),
	];

	if (col.auth) lines.push('`password_hash` VARCHAR(255) NOT NULL DEFAULT \'\'', '`token_version` INT NOT NULL DEFAULT 0');

	lines.push('PRIMARY KEY (`id`)');

	for (const u of col.unique) lines.push(`UNIQUE KEY ${q(uniqueName(col, u))} (${u.map(q).join(',')})`);
	for (const f of col.fields) if (f.kind === 'relation') lines.push(`KEY ${q(`ix_${col.name}_${f.name}`)} (${q(f.name)})`);

	return `CREATE TABLE IF NOT EXISTS ${q(col.name)} (\n\t${lines.join(',\n\t')}\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;
}

/**
 * Menyiapkan database: membuat tabel yang belum ada, menambah kolom baru, dan memperbarui view publik.
 * Aman dijalankan berulang kali saat server menyala.
 */
export async function migrate(): Promise<void> {
	await exec(`CREATE TABLE IF NOT EXISTS \`files\` (
		\`id\` BIGINT NOT NULL AUTO_INCREMENT,
		\`collection\` VARCHAR(64) NOT NULL,
		\`record_id\` VARCHAR(15) NOT NULL,
		\`field\` VARCHAR(64) NOT NULL,
		\`filename\` VARCHAR(255) NOT NULL,
		\`mime\` VARCHAR(100) NOT NULL,
		\`size\` INT NOT NULL,
		\`data\` LONGBLOB NOT NULL,
		\`created\` VARCHAR(32) NOT NULL,
		PRIMARY KEY (\`id\`),
		UNIQUE KEY \`uq_files_record_name\` (\`collection\`, \`record_id\`, \`filename\`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

	const tables = allCollections().filter((c) => !c.view);
	const views = allCollections().filter((c) => c.view);

	for (const col of tables) {
		await exec(createTableSql(col));

		const existing = new Set((await query<{ COLUMN_NAME: string }>(
			'SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?', [col.name],
		)).map((r) => r.COLUMN_NAME.toLowerCase()));

		for (const f of col.fields) {
			if (!existing.has(f.name.toLowerCase())) await exec(`ALTER TABLE ${q(col.name)} ADD COLUMN ${q(f.name)} ${columnType(f)} NULL`);
		}
	}

	for (const v of views) await exec(`CREATE OR REPLACE VIEW ${q(v.name)} AS ${v.view}`);
}

/** Buat admin pertama dari ADMIN_EMAIL dan ADMIN_PASSWORD bila belum ada admin sama sekali. */
export async function ensureFirstAdmin(): Promise<void> {
	if (!env.adminEmail || !env.adminPassword) return;
	if (env.adminRenameFrom) await renameAdminEmail();

	const [row] = await query<{ n: number }>("SELECT COUNT(*) AS n FROM `users` WHERE `role` = 'admin'");

	if (Number(row?.n ?? 0) > 0) return;
	if (env.adminPassword.length < 8) throw new Error('ADMIN_PASSWORD minimal 8 karakter.');

	const user: Row = await systemCreate('users', {
		email: env.adminEmail,
		name: env.adminName,
		role: 'admin',
		participant_status: 'active',
		verified: true,
		consent_program: true,
		is_demo: false,
	});

	await exec('UPDATE `users` SET `password_hash` = ?, `token_version` = 0 WHERE `id` = ?', [await hashPassword(env.adminPassword), user.id]);
	await ensureLevelProgress(String(user.id));
	console.log(`[admin] Akun admin pertama dibuat: ${env.adminEmail}. Hapus ADMIN_PASSWORD dari pengaturan setelah ini.`);
}

/**
 * Ganti email admin lama (ADMIN_RENAME_FROM) menjadi ADMIN_EMAIL dan atur kata sandinya dari ADMIN_PASSWORD.
 * Akunnya sama, jadi event dan data lain tetap milik akun itu. Tidak melakukan apa pun bila akun lama
 * tidak ada atau ADMIN_EMAIL sudah dipakai akun lain, jadi aman tetap terpasang saat start berikutnya.
 */
async function renameAdminEmail(): Promise<void> {
	if (env.adminPassword.length < 8) throw new Error('ADMIN_PASSWORD minimal 8 karakter.');

	const [old] = await query<{ id: string; role: string }>('SELECT `id`, `role` FROM `users` WHERE `email` = ?', [env.adminRenameFrom]);
	const [taken] = await query<{ id: string }>('SELECT `id` FROM `users` WHERE `email` = ?', [env.adminEmail]);

	if (!old || taken) return;
	if (old.role !== 'admin') throw new Error(`ADMIN_RENAME_FROM (${env.adminRenameFrom}) bukan akun admin.`);

	await exec(
		'UPDATE `users` SET `email` = ?, `verified` = 1, `password_hash` = ?, `token_version` = `token_version` + 1, `updated` = ? WHERE `id` = ?',
		[env.adminEmail, await hashPassword(env.adminPassword), nowStamp(), old.id],
	);
	console.log(`[admin] Email admin diganti dari ${env.adminRenameFrom} menjadi ${env.adminEmail}. Hapus ADMIN_PASSWORD dan ADMIN_RENAME_FROM dari pengaturan.`);
}
