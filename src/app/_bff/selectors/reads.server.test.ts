import { backendHttp } from '@/shared/api/index.server';
import { getAuthBackendConfig } from '@/shared/config/index.server';

import { currentBackendSession } from '../../_auth/session.server';
import { readSelectorForSession } from './reads.server';

jest.mock('server-only', () => ({}), { virtual: true });
jest.mock('@/shared/api/index.server', () => ({ backendHttp: jest.fn() }));
jest.mock('@/shared/config/index.server', () => ({ getAuthBackendConfig: jest.fn() }));
jest.mock('../../_auth/session.server', () => ({ currentBackendSession: jest.fn() }));

const session = jest.mocked(currentBackendSession);
const http = jest.mocked(backendHttp);
const config = jest.mocked(getAuthBackendConfig);
const uuid = '550e8400-e29b-41d4-a716-446655440000';

beforeEach(() => {
	jest.clearAllMocks();
	session.mockResolvedValue({ status: 'success', data: { accessToken: 'test-token' } } as never);
	config.mockReturnValue({
		apiOrigin: 'https://example.test',
		allowedOrigins: ['https://example.test'],
		allowLocalHttp: false,
	});
});

it('checks session for every request and never calls backend without one', async () => {
	session.mockResolvedValue({ status: 'unauthenticated' });
	expect(await readSelectorForSession('users', { search: '' })).toEqual({
		status: 'unauthenticated',
	});
	expect(http).not.toHaveBeenCalled();
});

it('rejects malformed inputs before backend access', async () => {
	for (const input of [
		{ id: 'bad' },
		{ search: 'x'.repeat(256) },
		{ search: '', url: 'https://example.test' },
	]) {
		expect(await readSelectorForSession('users', input)).toEqual({ status: 'error' });
	}
	expect(await readSelectorForSession('collections', { id: '1/../../2' })).toEqual({
		status: 'error',
	});
	expect(http).not.toHaveBeenCalled();
});

it('uses fixed search paths and projects only id and label', async () => {
	http.mockImplementation(async (options) => ({
		status: 'response',
		value: await options.decode({
			status: 200,
			json: () => Promise.resolve({ data: [{ id: uuid, username: 'Alice', email: 'private' }] }),
		} as Response),
	}));
	expect(await readSelectorForSession('users', { search: 'alice & bob' })).toEqual({
		status: 'success',
		items: [{ id: uuid, label: 'Alice' }],
	});
	expect(http.mock.calls[0][0]).toMatchObject({
		path: '/users?page=1&limit=10&search=alice+%26+bob',
		cache: 'no-store',
		method: 'GET',
	});
});

it('reads an authorized collection by id without returning other fields', async () => {
	http.mockImplementation(async (options) => ({
		status: 'response',
		value: await options.decode({
			status: 200,
			json: () => Promise.resolve({ id: 12, title: 'Course', secret: 'private' }),
		} as Response),
	}));
	expect(await readSelectorForSession('collections', { id: '12' })).toEqual({
		status: 'success',
		items: [{ id: '12', label: 'Course' }],
	});
	expect(http.mock.calls[0][0].path).toBe('/collections/12');
});

it('returns a safe forbidden status without backend details', async () => {
	http.mockImplementation(async (options) => ({
		status: 'response',
		value: await options.decode({ status: 403 } as Response),
	}));
	expect(await readSelectorForSession('users', { id: uuid })).toEqual({ status: 'forbidden' });
});

it('uses the authorized collection search and a fixed first page', async () => {
	http.mockImplementation(async (options) => ({
		status: 'response',
		value: await options.decode({
			status: 200,
			json: () => Promise.resolve({ data: [{ id: 12, title: 'Course', description: 'private' }] }),
		} as Response),
	}));
	expect(await readSelectorForSession('collections', { search: 'description' })).toEqual({
		status: 'success',
		items: [{ id: '12', label: 'Course' }],
	});
	expect(http.mock.calls[0][0]).toMatchObject({
		path: '/collections?page=1&limit=10&titleOrDescriptionSearch=description',
		method: 'GET',
		cache: 'no-store',
	});
});

it.each([401, 403, 500])('maps backend %i without exposing its body', async (status) => {
	http.mockImplementation(async (options) => ({
		status: 'response',
		value: await options.decode({ status } as Response),
	}));
	expect(await readSelectorForSession('collections', { id: '12' })).toEqual({
		status: status === 401 ? 'unauthenticated' : status === 403 ? 'forbidden' : 'error',
	});
});

it('reads a user by ID and rejects an identity mismatch', async () => {
	http.mockImplementation(async (options) => ({
		status: 'response',
		value: await options.decode({
			status: 200,
			json: () => Promise.resolve({ id: uuid, username: 'Alice', email: 'private' }),
		} as Response),
	}));
	expect(await readSelectorForSession('users', { id: uuid })).toEqual({
		status: 'success',
		items: [{ id: uuid, label: 'Alice' }],
	});
	expect(http.mock.calls[0][0].path).toBe(`/users/${uuid}`);
	expect(await readSelectorForSession('users', { id: uuid.toUpperCase() })).toEqual({
		status: 'success',
		items: [{ id: uuid.toUpperCase(), label: 'Alice' }],
	});
	expect(
		await readSelectorForSession('users', { id: '550e8400-e29b-41d4-a716-446655440001' }),
	).toEqual({ status: 'error' });
});

it('converts transport failures and malformed JSON into safe errors', async () => {
	http.mockResolvedValue({ status: 'error', kind: 'network' });
	expect(await readSelectorForSession('users', { search: '' })).toEqual({ status: 'error' });
	http.mockRejectedValue(new Error('private backend details'));
	expect(await readSelectorForSession('users', { search: '' })).toEqual({ status: 'error' });
});

it('bounds collection searches to 255 characters at the BFF boundary', async () => {
	expect(await readSelectorForSession('collections', { search: 'x'.repeat(256) })).toEqual({
		status: 'error',
	});
	expect(http).not.toHaveBeenCalled();
});

it.each(['unauthenticated', 'refresh-required', 'error'] as const)(
	'returns only safe session status %s',
	async (status) => {
		session.mockResolvedValue({ status, secret: 'must not escape' } as never);
		expect(await readSelectorForSession('users', { search: '' })).toEqual({ status });
		expect(http).not.toHaveBeenCalled();
	},
);

it('allows a 255-character collection search', async () => {
	http.mockResolvedValue({ status: 'error', kind: 'network' });
	await readSelectorForSession('collections', { search: 'x'.repeat(255) });
	expect(http).toHaveBeenCalledTimes(1);
});

it('maps unexpected session status to a generic error', async () => {
	session.mockResolvedValue({ status: 'private-status', detail: 'private' } as never);
	expect(await readSelectorForSession('users', { search: '' })).toEqual({ status: 'error' });
});
