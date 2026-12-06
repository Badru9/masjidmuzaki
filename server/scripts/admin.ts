/**
 * Membuat akun admin, atau mengatur ulang kata sandinya bila emailnya sudah ada.
 * Pakai: ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run admin
 */
import { closePool, exec, query } from '../db.ts';
import { assertEnv, env } from '../env.ts';
import { ensureLevelProgress } from '../hooks/index.ts';
import { migrate } from '../migrate.ts';
import { hashPassword } from '../password.ts';
import '../schema.ts';
import { systemCreate } from '../system.ts';

assertEnv();

if (!env.adminEmail || env.adminPassword.length < 8) {
	console.error('Isi ADMIN_EMAIL dan ADMIN_PASSWORD (minimal 8 karakter).');
	process.exit(1);
}

await migrate();

const [existing] = await query<{ id: string }>('SELECT `id` FROM `users` WHERE `email` = ?', [env.adminEmail]);
const hash = await hashPassword(env.adminPassword);

if (existing) {
	await exec("UPDATE `users` SET `role` = 'admin', `participant_status` = 'active', `verified` = 1, `password_hash` = ?, `token_version` = `token_version` + 1 WHERE `id` = ?", [hash, existing.id]);
	console.log(`Akun ${env.adminEmail} dijadikan admin dan kata sandinya diatur ulang.`);
} else {
	const user = await systemCreate('users', { email: env.adminEmail, name: env.adminName, role: 'admin', participant_status: 'active', verified: true, consent_program: true, is_demo: false });

	await exec('UPDATE `users` SET `password_hash` = ? WHERE `id` = ?', [hash, user.id]);
	await ensureLevelProgress(String(user.id));
	console.log(`Akun admin dibuat: ${env.adminEmail}`);
}

await closePool();
