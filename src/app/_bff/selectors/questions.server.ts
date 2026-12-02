import 'server-only';

import { isChooseQuestionsInput, readChooseQuestions } from '@/entities/question/index.server';
import { getAuthBackendConfig } from '@/shared/config/index.server';

import { currentBackendSession } from '../../_auth/session.server';

export async function readQuestionsForSelection(input: unknown) {
	try {
		const session = await currentBackendSession();
		if (session.status !== 'success')
			return {
				status:
					session.status === 'unauthenticated' || session.status === 'refresh-required'
						? session.status
						: 'error',
			} as const;
		if (!isChooseQuestionsInput(input)) return { status: 'error' } as const;
		return await readChooseQuestions(input, session.data.accessToken, getAuthBackendConfig());
	} catch {
		return { status: 'error' } as const;
	}
}
