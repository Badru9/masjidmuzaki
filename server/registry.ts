import type { Collection } from './model.ts';

const all = new Map<string, Collection>();

export function register(cols: Collection[]): void {
	for (const c of cols) all.set(c.name, c);
}

export function getCollection(name: string): Collection | undefined {
	return all.get(name);
}

export function mustCollection(name: string): Collection {
	const c = all.get(name);

	if (!c) throw new Error(`Koleksi tidak ada: ${name}`);

	return c;
}

export const allCollections = (): Collection[] => [...all.values()];
