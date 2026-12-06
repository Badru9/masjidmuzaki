import type { Context, MiddlewareHandler } from 'hono';
import { getConnInfo } from '@hono/node-server/conninfo';
import { env } from './env.ts';

/** Pembatas sederhana di memori: cukup untuk satu proses server. */
const buckets = new Map<string, { count: number; resetAt: number }>();

setInterval(() => {
	const now = Date.now();

	for (const [k, v] of buckets) if (v.resetAt < now) buckets.delete(k);
}, 60_000).unref();

export function clientIp(c: Context): string {
	if (env.trustProxy) {
		const forwarded = c.req.header('x-forwarded-for')?.split(',')[0]?.trim();

		if (forwarded) return forwarded;
	}

	try {
		return getConnInfo(c).remote.address || 'unknown';
	} catch {
		return 'unknown';
	}
}

export function rateLimit(name: string, limit: number, windowMs: number, when: (c: Context) => boolean = () => true): MiddlewareHandler {
	return async (c, next) => {
		if (process.env.RATE_LIMIT === '0' || !when(c)) return next();

		const key = `${name}:${clientIp(c)}`;
		const now = Date.now();
		const bucket = buckets.get(key);

		if (!bucket || bucket.resetAt < now) buckets.set(key, { count: 1, resetAt: now + windowMs });
		else if (++bucket.count > limit) {
			c.header('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));

			return c.json({ status: 429, message: 'Terlalu banyak permintaan. Coba lagi sebentar lagi.', data: {} }, 429);
		}

		return next();
	};
}
