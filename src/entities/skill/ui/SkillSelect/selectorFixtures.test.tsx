import { StrictMode } from 'react';

import { render, screen } from '@testing-library/react';

import { SelectorFixtures } from '../../../../../.storybook/selectorFixtures';

test('fixtures restore fetch after StrictMode and overlapping stories unmount out of order', async () => {
	const original = window.fetch;
	const first = render(
		<StrictMode>
			<SelectorFixtures>
				<span>first ready</span>
			</SelectorFixtures>
		</StrictMode>,
	);
	await screen.findByText('first ready');
	const mockFetch = window.fetch;
	expect(mockFetch).not.toBe(original);
	const second = render(
		<SelectorFixtures>
			<span>second ready</span>
		</SelectorFixtures>,
	);
	await screen.findByText('second ready');
	first.unmount();
	expect(window.fetch).toBe(mockFetch);
	await expect(window.fetch('https://unrelated.invalid/never')).rejects.toThrow(
		'blocks non-demo requests',
	);
	second.unmount();
	expect(window.fetch).toBe(original);
});

test('fixture data depends on specialization, skills and company search', async () => {
	const previousResponse = Object.getOwnPropertyDescriptor(globalThis, 'Response');
	class TestResponse {
		constructor(private readonly body: string) {}
		json() {
			return Promise.resolve(JSON.parse(this.body) as { data: { id: string | number }[] });
		}
	}
	Object.defineProperty(globalThis, 'Response', { configurable: true, value: TestResponse });
	try {
		const view = render(
			<SelectorFixtures>
				<span>fixtures ready</span>
			</SelectorFixtures>,
		);
		await screen.findByText('fixtures ready');
		const a = (await (
			await window.fetch('https://fixture.invalid/skills?specializations=1')
		).json()) as { data: { id: number }[] };
		const b = (await (
			await window.fetch('https://fixture.invalid/skills?specializations=2')
		).json()) as { data: { id: number }[] };
		const topics = (await (
			await window.fetch('https://fixture.invalid/topics?skillIds=2')
		).json()) as { data: { id: number }[] };
		const companies = (await (
			await window.fetch(
				'https://fixture.invalid/company/public-companies?titleOrLegalNameOrDescriptionSearch=yeawork',
			)
		).json()) as { data: { id: string }[] };
		expect(a.data.map((item) => item.id)).toEqual([1, 2]);
		expect(b.data.map((item) => item.id)).toEqual([3]);
		expect(topics.data.map((item) => item.id)).toEqual([3]);
		expect(companies.data.map((item) => item.id)).toEqual(['one']);
		view.unmount();
	} finally {
		if (previousResponse) Object.defineProperty(globalThis, 'Response', previousResponse);
		else Reflect.deleteProperty(globalThis, 'Response');
	}
});
