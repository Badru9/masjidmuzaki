import PocketBase, { type SendOptions } from 'pocketbase';

/**
 * Klien untuk API server sendiri (folder `server/`). API-nya sengaja berbentuk sama dengan PocketBase,
 * jadi library klien ini dipakai apa adanya. Kosongkan VITE_API_URL bila API satu alamat dengan website.
 */
const POCKETBASE_API_URL = import.meta.env.VITE_API_URL || '/';

const pocketbaseClient = new PocketBase(POCKETBASE_API_URL);

// Bagian halaman yang memuat koleksi yang sama bersamaan tidak boleh saling membatalkan permintaan.
pocketbaseClient.autoCancellation(false);

// PocketBase 0.42+ answers 401 to any request carrying an expired or unknown
// token, public reads included.
if (typeof window !== 'undefined') {
	const { authStore } = pocketbaseClient;

	pocketbaseClient.afterSend = (response: Response, data: unknown, options?: SendOptions) => {
		if (response.status === 401 && authStore.token && options?.headers?.Authorization === authStore.token) {
			authStore.clear();
			window.location.reload();
		}

		return data;
	};

	if (authStore.token && !authStore.isValid) {
		authStore.clear();
	} else if (authStore.isValid && authStore.record?.collectionName) {
		pocketbaseClient
			.collection(authStore.record.collectionName)
			.authRefresh({ requestKey: null })
			.catch(() => {});
	}
}

export default pocketbaseClient;

export { pocketbaseClient, POCKETBASE_API_URL };
