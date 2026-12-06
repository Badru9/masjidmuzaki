import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compileFilter, compileSort } from '../filter.ts';
import '../schema.ts';
import { mustCollection } from '../registry.ts';

const catalog = mustCollection('catalog');

test('filter sederhana diikat sebagai parameter', () => {
	const f = compileFilter("owner = 'abc' && product_status = 'active'", catalog);

	assert.equal(f.sql, '(`owner` = ? AND `product_status` = ?)');
	assert.deepEqual(f.params, ['abc', 'active']);
});

test('kurung dan || dipertahankan', () => {
	const f = compileFilter("(a_none = 1) || owner = 'x'".replace('a_none', 'price'), catalog);

	assert.equal(f.sql, '((`price` = ?) OR `owner` = ?)');
});

test('boolean dan null', () => {
	assert.deepEqual(compileFilter('is_demo = false', catalog).params, [0]);
	assert.match(compileFilter("sku = ''", catalog).sql, /IS NULL OR/);
	assert.match(compileFilter('price != null', catalog).sql, /IS NOT NULL/);
});

test('~ memakai LIKE dengan karakter khusus di-escape', () => {
	const f = compileFilter("name ~ '50%_off'", catalog);

	assert.match(f.sql, /LIKE \?/);
	assert.deepEqual(f.params, ['%50\\%\\_off%']);
});

test('kolom yang tidak ada ditolak', () => {
	assert.throws(() => compileFilter("password_hash = 'x'", mustCollection('users')), /tidak valid/);
	assert.throws(() => compileFilter("nope = 'x'", catalog), /tidak valid/);
});

test('upaya injeksi SQL: perintah ditolak, nilai berbahaya hanya menjadi teks terikat', () => {
	assert.throws(() => compileFilter("owner = 'x' OR 1=1 --", catalog));
	assert.throws(() => compileFilter("owner = 'x'; DROP TABLE catalog", catalog));

	const f = compileFilter("owner = 'x\\' OR \\'1\\'=\\'1' && name = '\\'; DROP TABLE catalog; --'", catalog);

	assert.equal(f.sql, '(`owner` = ? AND `name` = ?)');
	assert.deepEqual(f.params, ["x' OR '1'='1", "'; DROP TABLE catalog; --"]);
});

test('sintaks rusak ditolak', () => {
	for (const bad of ["owner = ", "owner 'x'", "owner = 'x", "(owner = 'x'", "owner = 'x' &&", "owner == 'x'", "owner = 'x'; DROP TABLE users", "1 = 1"]) {
		assert.throws(() => compileFilter(bad, catalog), `harus gagal: ${bad}`);
	}
});

test('urutan hanya untuk kolom yang dikenal', () => {
	assert.equal(compileSort('-created,name', catalog), '`created` DESC, `name` ASC, `id` ASC');
	assert.throws(() => compileSort('password_hash', mustCollection('users')));
	assert.throws(() => compileSort('name; DROP TABLE x', catalog));
});
