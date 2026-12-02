import { type ReactNode, useEffect, useState } from 'react';

export type FixtureState = 'ready' | 'empty' | 'error' | 'loading';
const entries: { token: object; fetcher: typeof fetch }[] = [];
let originalFetch: typeof fetch | undefined;
const dispatch: typeof fetch = (input, init) => {
	const current = entries[entries.length - 1];
	return current ? current.fetcher(input, init) : Promise.reject(new Error('No selector fixture'));
};
const install = (fetcher: typeof fetch) => {
	if (!entries.length) originalFetch = window.fetch;
	const entry = { token: {}, fetcher };
	entries.push(entry);
	window.fetch = dispatch;
	return () => {
		const index = entries.findIndex((item) => item.token === entry.token);
		if (index !== -1) entries.splice(index, 1);
		if (!entries.length) {
			if (window.fetch === dispatch) {
				if (originalFetch) window.fetch = originalFetch;
				else Reflect.deleteProperty(window, 'fetch');
			}
			originalFetch = undefined;
		}
	};
};
export const SelectorFixtures = ({
	children,
	state = 'ready',
}: {
	children: ReactNode;
	state?: FixtureState;
}) => {
	const [ready, setReady] = useState(false);
	useEffect(() => {
		const fake: typeof fetch = (input) => {
			const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
			const url = new URL(raw, window.location.href);
			const path = url.pathname;
			const rows = path.endsWith('/live-coding/tasks')
				? Array.from({ length: 18 }, (_, index) => ({
						id: `task-${index + 1}`,
						name: `Task ${index + 1}`,
					})).filter((task) =>
						task.name.toLowerCase().includes((url.searchParams.get('title') ?? '').toLowerCase()),
					)
				: path.endsWith('/skills')
					? url.searchParams.get('specializations') === '2'
						? [{ id: 3, title: 'Node.js', description: '', specializations: [] }]
						: [
								{ id: 1, title: 'TypeScript', description: '', specializations: [] },
								{ id: 2, title: 'React', description: '', specializations: [] },
							]
					: path.endsWith('/specializations')
						? [
								{ id: 1, title: 'Frontend', slug: 'frontend', description: '' },
								{ id: 2, title: 'Backend', slug: 'backend', description: '' },
							]
						: path.endsWith('/company/public-companies')
							? [
									{ id: 'one', title: 'YeaHub', legalName: 'YeaWork' },
									{ id: 'two', title: 'Example', legalName: 'Example LLC' },
								].filter((company) =>
									`${company.title} ${company.legalName}`
										.toLowerCase()
										.includes(
											(
												url.searchParams.get('titleOrLegalNameOrDescriptionSearch') ?? ''
											).toLowerCase(),
										),
								)
							: path.endsWith('/topics')
								? url.searchParams.get('skillIds') === '2'
									? [{ id: 3, title: 'Маршрутизация' }]
									: [
											{ id: 1, title: 'Компоненты' },
											{ id: 2, title: 'Состояние' },
										]
								: path.endsWith('/external-products/resource-types')
									? [
											{ code: 'video', description: 'Видео' },
											{ code: 'book', description: 'Книга' },
										]
									: null;
			if (rows === null) return Promise.reject(new Error('Storybook blocks non-demo requests'));
			if (state === 'loading') return new Promise<Response>(() => {});
			const total = state === 'empty' ? 0 : rows.length;
			const page = path.endsWith('/live-coding/tasks')
				? Number(url.searchParams.get('page') ?? '1')
				: 1;
			const limit = path.endsWith('/live-coding/tasks')
				? Number(url.searchParams.get('limit') ?? '10')
				: 100;
			const data =
				state === 'empty'
					? []
					: path.endsWith('/live-coding/tasks')
						? rows.slice((page - 1) * limit, page * limit)
						: rows;
			return Promise.resolve(
				new Response(
					JSON.stringify(
						path.endsWith('/external-products/resource-types')
							? data
							: { data, page, limit, total },
					),
					{
						status: state === 'error' ? 500 : 200,
						headers: { 'Content-Type': 'application/json' },
					},
				),
			);
		};
		const uninstall = install(fake);
		let active = true;
		queueMicrotask(() => {
			if (active) setReady(true);
		});
		return () => {
			active = false;
			uninstall();
		};
	}, [state]);
	return ready ? children : null;
};

// Local Server Action substitute: never consults fetch, cookies or the session.
export const makeProtectedSelectorFixture = (
	kind: 'users' | 'collections',
	state: FixtureState = 'ready',
) => {
	const rows =
		kind === 'users'
			? [
					{ id: '550e8400-e29b-41d4-a716-446655440000', label: 'Alice' },
					{ id: '550e8400-e29b-41d4-a716-446655440001', label: 'Bob' },
				]
			: [
					{ id: '1', label: 'Frontend' },
					{ id: '2', label: 'Backend' },
				];
	return (input: { id: string } | { search: string }) => {
		if (state === 'loading') return new Promise<never>(() => {});
		if (state === 'error') return Promise.resolve({ status: 'error' as const });
		const items =
			state === 'empty'
				? []
				: rows.filter((row) =>
						'id' in input
							? row.id === input.id
							: row.label.toLowerCase().includes(input.search.toLowerCase()),
					);
		return Promise.resolve({ status: 'success' as const, items });
	};
};
