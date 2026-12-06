import type { AuthInfo, Scope, WriteCtx } from './model.ts';

export const isAdmin = (auth: AuthInfo | null) => auth?.role === 'admin';

export const isOwner = (auth: AuthInfo | null, row?: Record<string, unknown>) => !!auth && !!row && row.owner === auth.id;

/** Apakah kolom dikirim klien DAN nilainya berbeda dari yang tersimpan. */
export function changed(ctx: WriteCtx, field: string): boolean {
	if (!(field in ctx.body)) return false;

	return (ctx.body[field] ?? '') !== (ctx.existing?.[field] ?? '');
}

export const readAll = (): Scope => 'all';
export const readNone = (): Scope => 'none';
export const readAuthed = (auth: AuthInfo | null): Scope => (auth ? 'all' : 'none');
export const readAdmin = (auth: AuthInfo | null): Scope => (isAdmin(auth) ? 'all' : 'none');

/** Pemilik melihat barisnya, admin melihat semuanya. */
export function readOwnerOrAdmin(auth: AuthInfo | null): Scope {
	if (!auth) return 'none';
	if (isAdmin(auth)) return 'all';

	return { sql: '`owner` = ?', params: [auth.id] };
}

/** Hanya pemilik. */
export function readOwnerOnly(auth: AuthInfo | null): Scope {
	return auth ? { sql: '`owner` = ?', params: [auth.id] } : 'none';
}

export const no = () => false;
export const yes = () => true;
export const authed = (c: WriteCtx) => !!c.auth;
export const admin = (c: WriteCtx) => isAdmin(c.auth);
export const ownerCreate = (c: WriteCtx) => !!c.auth && c.body.owner === c.auth.id;
export const ownerOrAdminRow = (c: WriteCtx) => isAdmin(c.auth) || isOwner(c.auth, c.existing);
