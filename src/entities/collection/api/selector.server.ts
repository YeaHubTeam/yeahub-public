import 'server-only';

import { backendHttp } from '@/shared/api/index.server';

export type SelectorItem = { id: string; label: string };
export type SelectorResult =
	| { status: 'success'; items: SelectorItem[] }
	| { status: 'unauthenticated' | 'refresh-required' | 'forbidden' | 'error' };

type Config = { apiOrigin: string; allowedOrigins: readonly string[] };

// Only the server composition root supplies credentials and a fixed domain.
export async function readCollectionSelector(
	input: { search: string } | { id: string },
	accessToken: string,
	config: Config,
): Promise<SelectorResult> {
	try {
		const byId = 'id' in input;
		const query = new URLSearchParams({ page: '1', limit: '10' });
		if (!byId && input.search) {
			query.set('titleOrDescriptionSearch', input.search);
		}
		const path = byId ? `/collections/${encodeURIComponent(input.id)}` : `/collections?${query}`;
		const result = await backendHttp<SelectorResult>({
			config,
			path,
			method: 'GET',
			effect: 'read',
			cache: 'no-store',
			timeoutMs: 5000,
			headers: { Authorization: `Bearer ${accessToken}` },
			decode: async (response) => {
				if (response.status === 401) return { status: 'unauthenticated' };
				if (response.status === 403) return { status: 'forbidden' };
				if (response.status !== 200) return { status: 'error' };
				const payload: unknown = await response.json();
				const object = (value: unknown): value is Record<string, unknown> =>
					typeof value === 'object' && value !== null && !Array.isArray(value);
				const values = byId
					? [payload]
					: object(payload) && Array.isArray(payload.data)
						? payload.data
						: null;
				if (!values) return { status: 'error' };
				const items: SelectorItem[] = [];
				for (const value of values) {
					if (!object(value)) return { status: 'error' };
					const label = value.title;
					const id = String(value.id);
					if (typeof id !== 'string' || typeof label !== 'string') return { status: 'error' };
					if (!validCollectionId(id)) return { status: 'error' };
					if (byId && id !== input.id) return { status: 'error' };
					if (label) items.push({ id, label });
				}
				return { status: 'success', items };
			},
		});
		return result.status === 'response' ? result.value : { status: 'error' };
	} catch {
		return { status: 'error' };
	}
}

export const validCollectionId = (id: string) =>
	/^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
