import { act, fireEvent, render as renderComponent, screen, within } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

import { ExpandableCard as Card } from './ExpandableCard';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/shared/config', () => ({ i18Namespace: { translation: 'translation' } }));

describe('Card', () => {
	test('renders basic card with children', () => {
		renderComponent(<Card>Card Content</Card>);
		expect(screen.getByText('Card Content')).toBeInTheDocument();
	});

	test('renders with title', () => {
		renderComponent(<Card title="Test Title">Content</Card>);
		expect(screen.getByText('Test Title')).toBeInTheDocument();
	});

	test('renders without title and actionRoute', () => {
		const { container } = renderComponent(<Card>Content</Card>);

		const header = container.querySelector('.card-header');
		expect(header).not.toBeInTheDocument();

		expect(screen.getByText('Content')).toBeInTheDocument();
	});

	test('renders with action link', () => {
		renderComponent(
			<Card actionRoute="/test" actionTitle="Test Action">
				Content
			</Card>,
		);
		const link = screen.getByTestId('Card_Link');
		expect(link).toBeInTheDocument();
		expect(link.closest('a')).toHaveAttribute('href', '/test');
	});

	test('renders disabled action', () => {
		renderComponent(
			<Card actionRoute="/test" actionTitle="Test Action" actionDisabled>
				Content
			</Card>,
		);
		const link = screen.getByText('Test Action').closest('a');
		expect(link).toHaveClass('link-disabled');
	});

	test('does not show expand button for short content', () => {
		renderComponent(
			<Card expandable>
				<div style={{ height: '100px' }}>Short Content</div>
			</Card>,
		);
		expect(screen.queryByText('expand')).not.toBeInTheDocument();
	});

	test('applies shadow classes correctly', () => {
		const { container } = renderComponent(
			<Card withShadow withOutsideShadow>
				Content
			</Card>,
		);
		expect(container.firstChild).toHaveClass('card-outside-shadow');
		expect(container.querySelector('.content')).toHaveClass('content-shadow');
	});

	test('applies bottom position for action', () => {
		const { container } = renderComponent(
			<Card actionRoute="/test" actionTitle="Test" isActionPositionBottom>
				Content
			</Card>,
		);
		expect(container.querySelector('.link')).toHaveClass('link-bottom');
		expect(container.querySelector('.content')).toHaveClass('content-bottom');
	});

	test('centers title when isTitleCenter is true', () => {
		renderComponent(
			<Card title="Test" isTitleCenter>
				Content
			</Card>,
		);
		expect(screen.getByTestId('Card_Header')).toHaveClass('card-header-title-center');
	});
});

test('expands and collapses measured content', () => {
	const measure = jest
		.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
		.mockReturnValue({ height: 300 } as DOMRect);
	try {
		const { container } = renderComponent(<Card expandable>Content</Card>);
		expect(container.firstChild).toHaveClass('card-expandable');
		fireEvent.click(screen.getByRole('button', { name: 'expand' }));
		expect(container.firstChild).toHaveStyle({ height: '420px' });
		fireEvent.click(screen.getByRole('button', { name: 'collapse' }));
		expect(container.firstChild).not.toHaveStyle({ height: '420px' });
		expect(screen.getByRole('button', { name: 'expand' })).toBeInTheDocument();
	} finally {
		measure.mockRestore();
	}
});

test('measures changing contents and disconnects the observer', () => {
	let callback: ResizeObserverCallback | undefined;
	let height = 300;
	const disconnect = jest.fn();
	const observe = jest.fn();
	const original = global.ResizeObserver;
	global.ResizeObserver = jest.fn().mockImplementation((cb: ResizeObserverCallback) => {
		callback = cb;
		return { observe, disconnect, unobserve: jest.fn() };
	});
	const measure = jest
		.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
		.mockImplementation(() => ({ height }) as DOMRect);
	try {
		const { container, rerender, unmount } = renderComponent(<Card expandable>first</Card>);
		expect(observe).toHaveBeenCalled();
		fireEvent.click(screen.getByRole('button', { name: 'expand' }));
		height = 500;
		act(() => callback?.([], {} as ResizeObserver));
		expect(container.firstChild).toHaveStyle({ height: '620px' });
		height = 100;
		rerender(<Card expandable>second</Card>);
		expect(screen.queryByRole('button', { name: 'collapse' })).not.toBeInTheDocument();
		expect(container.firstChild).not.toHaveClass('card-expandable');
		unmount();
		expect(disconnect).toHaveBeenCalled();
	} finally {
		measure.mockRestore();
		global.ResizeObserver = original;
	}
});

test('expansion inside a form does not submit', () => {
	const measure = jest
		.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
		.mockReturnValue({ height: 300 } as DOMRect);
	const submit = jest.fn((event) => event.preventDefault());
	try {
		renderComponent(
			<form onSubmit={submit}>
				<Card expandable>Content</Card>
			</form>,
		);
		const button = screen.getByRole('button', { name: 'expand' });
		expect(button).toHaveAttribute('type', 'button');
		fireEvent.click(button);
		expect(submit).not.toHaveBeenCalled();
	} finally {
		measure.mockRestore();
	}
});

test('uses independent gradient ids and controls', () => {
	const measure = jest
		.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
		.mockReturnValue({ height: 300 } as DOMRect);
	try {
		const { container } = renderComponent(
			<>
				<Card expandable dataTestId="one">
					One
				</Card>
				<Card expandable dataTestId="two">
					Two
				</Card>
			</>,
		);
		const gradients = [...container.querySelectorAll('linearGradient')].map((node) => node.id);
		expect(gradients).toHaveLength(2);
		expect(gradients[0]).not.toBe(gradients[1]);
		expect(container.querySelectorAll('path[fill]')[0]).toHaveAttribute(
			'fill',
			`url(#${gradients[0]})`,
		);
		fireEvent.click(within(screen.getByTestId('one')).getByRole('button', { name: 'expand' }));
		expect(
			within(screen.getByTestId('two')).getByRole('button', { name: 'expand' }),
		).toBeInTheDocument();
	} finally {
		measure.mockRestore();
	}
});

test('disabled action cannot be activated with keyboard or click', () => {
	renderComponent(<Card actionRoute="/test" actionTitle="Action" actionDisabled />);
	const link = screen.getByText('Action').closest('a')!;
	expect(link).toHaveAttribute('aria-disabled', 'true');
	expect(link).toHaveAttribute('tabindex', '-1');
	expect(fireEvent.click(link)).toBe(false);
});

test('hydrates separate card ids without mismatches', async () => {
	const measure = jest
		.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
		.mockReturnValue({ height: 300 } as DOMRect);
	const error = jest.spyOn(console, 'error').mockImplementation(() => {});
	const element = (
		<>
			<Card expandable>One</Card>
			<Card expandable>Two</Card>
		</>
	);
	const container = document.createElement('div');
	document.body.appendChild(container);
	let root: ReturnType<typeof hydrateRoot> | undefined;
	try {
		container.innerHTML = renderToString(element);
		await act(async () => {
			root = hydrateRoot(container, element);
			await Promise.resolve();
		});
		const ids = [...container.querySelectorAll('linearGradient')].map((node) => node.id);
		expect(ids).toHaveLength(2);
		expect(ids[0]).not.toBe(ids[1]);
		expect(error).not.toHaveBeenCalled();
	} finally {
		if (root)
			await act(async () => {
				root?.unmount();
				await Promise.resolve();
			});
		container.remove();
		measure.mockRestore();
		error.mockRestore();
	}
});
