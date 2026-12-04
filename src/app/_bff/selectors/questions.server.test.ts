import { backendHttp } from '@/shared/api/index.server';
import { getAuthBackendConfig } from '@/shared/config/index.server';

import { currentBackendSession } from '../../_auth/session.server';
import { readQuestionsForSelection } from './questions.server';

jest.mock('server-only', () => ({}), { virtual: true });
jest.mock('@/shared/api/index.server', () => ({ backendHttp: jest.fn() }));
jest.mock('@/shared/config/index.server', () => ({ getAuthBackendConfig: jest.fn() }));
jest.mock('../../_auth/session.server', () => ({ currentBackendSession: jest.fn() }));
const http = jest.mocked(backendHttp);
const session = jest.mocked(currentBackendSession);
const valid = { title: 'query', page: 2, limit: 10, specializationId: 3 };
beforeEach(() => {
	jest.clearAllMocks();
	session.mockResolvedValue({ status: 'success', data: { accessToken: 'test-token' } } as never);
	const config = jest.mocked(getAuthBackendConfig);
	config.mockReturnValue({
		apiOrigin: 'https://example.test',
		allowedOrigins: ['https://example.test'],
		allowLocalHttp: false,
	});
});
it('requires a current session without exposing session fields', async () => {
	session.mockResolvedValue({ status: 'unauthenticated', secret: 'private' } as never);
	expect(await readQuestionsForSelection(valid)).toEqual({ status: 'unauthenticated' });
	expect(http).not.toHaveBeenCalled();
});
it.each([
	{ ...valid, page: 0 },
	{ ...valid, page: 1.5 },
	{ ...valid, limit: 11 },
	{ ...valid, specializationId: [1, 2] },
	{ ...valid, specializationId: 0 },
	{ ...valid, title: 'x'.repeat(1001) },
	{ ...valid, url: 'other' },
])('rejects invalid client inputs', async (input) => {
	expect(await readQuestionsForSelection(input)).toEqual({ status: 'error' });
	expect(http).not.toHaveBeenCalled();
});
it('uses the fixed authenticated endpoint and projects only needed fields', async () => {
	http.mockImplementation(async (options) => ({
		status: 'response',
		value: await options.decode({
			status: 200,
			json: () =>
				Promise.resolve({
					data: [{ id: 7, title: 'Question', answer: 'private' }],
					page: 2,
					limit: 10,
					total: 22,
				}),
		} as Response),
	}));
	expect(await readQuestionsForSelection(valid)).toEqual({
		status: 'success',
		data: [{ id: 7, title: 'Question' }],
		page: 2,
		limit: 10,
		total: 22,
	});
	expect(http.mock.calls[0][0]).toMatchObject({
		path: '/questions?title=query&page=2&limit=10&skillFilterMode=ANY&specializationId=3',
		method: 'GET',
		cache: 'no-store',
		timeoutMs: 5000,
		headers: { Authorization: 'Bearer test-token' },
	});
});
it.each([401, 403, 500])('maps %s safely', async (status) => {
	http.mockImplementation(async (options) => ({
		status: 'response',
		value: await options.decode({ status } as Response),
	}));
	expect(await readQuestionsForSelection(valid)).toEqual({
		status: status === 401 ? 'unauthenticated' : status === 403 ? 'forbidden' : 'error',
	});
});
it('rejects malformed or oversized pages', async () => {
	http.mockImplementation(async (options) => ({
		status: 'response',
		value: await options.decode({
			status: 200,
			json: () =>
				Promise.resolve({
					data: Array(11).fill({ id: 1, title: 'x' }),
					page: 2,
					limit: 10,
					total: 22,
				}),
		} as Response),
	}));
	expect(await readQuestionsForSelection(valid)).toEqual({ status: 'error' });
});

it('accepts the requested out-of-range page and still rejects a changed nonempty page', async () => {
	http.mockImplementation(async (options) => ({
		status: 'response',
		value: await options.decode({
			status: 200,
			json: () => Promise.resolve({ data: [], page: 3, limit: 10, total: 5 }),
		} as Response),
	}));
	expect(await readQuestionsForSelection({ ...valid, page: 3 })).toEqual({
		status: 'success',
		data: [],
		page: 3,
		limit: 10,
		total: 5,
	});
	http.mockImplementation(async (options) => ({
		status: 'response',
		value: await options.decode({
			status: 200,
			json: () => Promise.resolve({ data: [], page: 1, limit: 10, total: 5 }),
		} as Response),
	}));
	expect(await readQuestionsForSelection({ ...valid, page: 3 })).toEqual({ status: 'error' });
});
