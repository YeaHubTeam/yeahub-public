import 'server-only';

import { backendHttp } from '@/shared/api/index.server';

import type { ChooseQuestionsInput, ChooseQuestionsResult } from '../model/types/chooseQuestions';

const object = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);
const positive = (value: unknown) => Number.isSafeInteger(value) && (value as number) > 0;
export const isChooseQuestionsInput = (input: unknown): input is ChooseQuestionsInput => {
	if (
		!object(input) ||
		Object.keys(input).some((key) => !['title', 'page', 'limit', 'specializationId'].includes(key))
	)
		return false;
	return (
		typeof input.title === 'string' &&
		input.title.length <= 1000 &&
		positive(input.page) &&
		(input.page as number) <= Math.floor(Number.MAX_SAFE_INTEGER / 10) &&
		input.limit === 10 &&
		(input.specializationId === undefined || positive(input.specializationId))
	);
};
export const readChooseQuestions = async (
	input: ChooseQuestionsInput,
	accessToken: string,
	config: { apiOrigin: string; allowedOrigins: readonly string[] },
): Promise<ChooseQuestionsResult> => {
	if (!isChooseQuestionsInput(input) || !/^[A-Za-z0-9._~-]+$/.test(accessToken))
		return { status: 'error' };
	const query = new URLSearchParams({
		title: input.title,
		page: String(input.page),
		limit: '10',
		skillFilterMode: 'ANY',
	});
	if (input.specializationId !== undefined)
		query.set('specializationId', String(input.specializationId));
	try {
		const result = await backendHttp<ChooseQuestionsResult>({
			config,
			path: `/questions?${query}`,
			method: 'GET',
			effect: 'read',
			cache: 'no-store',
			timeoutMs: 5000,
			headers: { Authorization: `Bearer ${accessToken}` },
			decode: async (response) => {
				if (response.status === 401) return { status: 'unauthenticated' };
				if (response.status === 403) return { status: 'forbidden' };
				if (response.status !== 200) return { status: 'error' };
				const dto: unknown = await response.json();
				if (
					!object(dto) ||
					!Array.isArray(dto.data) ||
					dto.data.length > 10 ||
					!Number.isSafeInteger(dto.total) ||
					(dto.total as number) < 0 ||
					!Number.isSafeInteger(dto.page) ||
					!positive(dto.page) ||
					dto.limit !== 10 ||
					(dto.page !== input.page && !(dto.total === 0 && dto.page === 1))
				)
					return { status: 'error' };
				const data: { id: number; title: string }[] = [];
				for (const row of dto.data) {
					if (
						!object(row) ||
						!positive(row.id) ||
						typeof row.title !== 'string' ||
						data.some((item) => item.id === row.id)
					)
						return { status: 'error' };
					data.push({ id: row.id as number, title: row.title });
				}
				return {
					status: 'success',
					data,
					page: dto.page,
					limit: 10,
					total: dto.total as number,
				};
			},
		});
		return result.status === 'response' ? result.value : { status: 'error' };
	} catch {
		return { status: 'error' };
	}
};
