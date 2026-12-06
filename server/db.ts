import mysql, { type Pool, type PoolConnection, type ResultSetHeader } from 'mysql2/promise';
import { env } from './env.ts';

let pool: Pool | null = null;

export function getPool(): Pool {
	if (!pool) {
		const url = new URL(env.databaseUrl);
		pool = mysql.createPool({
			host: url.hostname,
			port: Number(url.port || 3306),
			user: decodeURIComponent(url.username),
			password: decodeURIComponent(url.password),
			database: url.pathname.replace(/^\//, ''),
			charset: 'utf8mb4',
			connectionLimit: 8,
			dateStrings: true,
			decimalNumbers: true,
			timezone: 'Z',
			multipleStatements: false,
		});
	}

	return pool;
}

export type Row = Record<string, unknown>;
type Params = unknown[];

/** Kueri dengan parameter terikat. Jangan pernah menyambung nilai dari pengguna ke SQL. */
export async function query<T = Row>(sql: string, params: Params = [], conn?: PoolConnection): Promise<T[]> {
	const [rows] = await (conn ?? getPool()).query(sql, params);

	return rows as T[];
}

export async function exec(sql: string, params: Params = [], conn?: PoolConnection): Promise<ResultSetHeader> {
	const [result] = await (conn ?? getPool()).query(sql, params);

	return result as ResultSetHeader;
}

export async function closePool(): Promise<void> {
	await pool?.end();
	pool = null;
}
