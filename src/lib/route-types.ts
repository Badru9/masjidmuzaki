/** Tipe kecil pengganti tipe otomatis React Router mode framework. */
export declare namespace Route {
	type Params = Record<string, string | undefined>;
	type Match = { id: string; loaderData: unknown } | undefined;
	interface MetaArgs {
		matches: readonly Match[];
		location: { pathname: string };
		params: Params;
	}
}
