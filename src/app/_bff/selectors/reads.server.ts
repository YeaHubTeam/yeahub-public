import 'server-only';

import { readCollectionSelector, validCollectionId } from '@/entities/collection/index.server';
import { readUserSelector, uuid } from '@/entities/user/index.server';
import type { SelectorResult } from '@/entities/user/index.server';
import { getAuthBackendConfig } from '@/shared/config/index.server';

import { currentBackendSession } from '../../_auth/session.server';

export async function readSelectorForSession(
	kind: 'users' | 'collections',
	input: unknown,
): Promise<SelectorResult> {
	try {
		const session = await currentBackendSession();
		if (session.status !== 'success') {
			return {
				status:
					session.status === 'unauthenticated' || session.status === 'refresh-required'
						? session.status
						: 'error',
			};
		}
		if (typeof input !== 'object' || input === null || Array.isArray(input))
			return { status: 'error' };
		const request = input as Record<string, unknown>;
		const keys = Object.keys(request);
		if (keys.length !== 1) return { status: 'error' };
		if (
			keys[0] === 'search' &&
			typeof request.search === 'string' &&
			request.search.length <= 255 // Collection DTO has no maximum; bound this public action defensively.
		) {
			return await (kind === 'users' ? readUserSelector : readCollectionSelector)(
				{ search: request.search },
				session.data.accessToken,
				getAuthBackendConfig(),
			);
		}
		if (
			keys[0] === 'id' &&
			typeof request.id === 'string' &&
			(kind === 'users' ? uuid.test(request.id) : validCollectionId(request.id))
		) {
			return await (kind === 'users' ? readUserSelector : readCollectionSelector)(
				{ id: request.id },
				session.data.accessToken,
				getAuthBackendConfig(),
			);
		}
		return { status: 'error' };
	} catch {
		return { status: 'error' };
	}
}
