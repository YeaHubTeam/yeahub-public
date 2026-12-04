import Image from 'next/image';

import { act, fireEvent, render, screen } from '@testing-library/react';

import { CollapsibleChipGrid } from './CollapsibleChipGrid';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/shared/config', () => ({
	Translation: { HIDE: 'hide', SHOW_ALL: 'show_all' },
	i18Namespace: { translation: 'translation' },
}));
const disconnect = jest.fn();
const observe = jest.fn();
let resizeCallback: ResizeObserverCallback;
let positions: Record<string, number>;
class Observer {
	constructor(callback: ResizeObserverCallback) {
		resizeCallback = callback;
	}
	observe = observe;
	disconnect = disconnect;
	unobserve = jest.fn();
}
const rect = (top: number) => ({
	top,
	bottom: top + 20,
	height: 20,
	left: 0,
	right: 40,
	width: 40,
	x: 0,
	y: top,
	toJSON: () => ({}),
});
beforeEach(() => {
	positions = { Visible: 0, Hidden: 130, New: 160 };
	global.ResizeObserver = Observer;
	jest.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(200);
	jest
		.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
		.mockReturnValue({ ...rect(0), height: 0, bottom: 0 });
	Object.defineProperty(Range.prototype, 'getBoundingClientRect', {
		configurable: true,
		value: function (this: Range) {
			return rect(positions[this.startContainer.textContent ?? ''] ?? 0);
		},
	});
});
afterEach(() => {
	jest.restoreAllMocks();
	delete (Range.prototype as Partial<Range>).getBoundingClientRect;
	disconnect.mockClear();
	observe.mockClear();
});

test('marks only hidden items inert and restores them on expansion', () => {
	render(
		<CollapsibleChipGrid>
			<button>Visible</button>
			<button data-custom="keep">Hidden</button>
		</CollapsibleChipGrid>,
	);
	const visible = screen.getByText('Visible');
	const hidden = screen.getByText('Hidden');
	expect(visible.parentElement).not.toHaveAttribute('inert');
	expect(hidden.parentElement).toHaveAttribute('inert');
	expect(hidden).toHaveAttribute('data-custom', 'keep');
	const toggle = screen.getByRole('button', { name: 'show_all' });
	expect(toggle).toHaveAttribute('aria-expanded', 'false');
	expect(document.getElementById(toggle.getAttribute('aria-controls')!)).toBeInTheDocument();
	fireEvent.click(toggle);
	expect(hidden.parentElement).not.toHaveAttribute('inert');
	expect(toggle).toHaveAttribute('aria-expanded', 'true');
	hidden.focus();
	fireEvent.click(toggle);
	expect(toggle).toHaveFocus();
	expect(hidden.parentElement).toHaveAttribute('inert');
});
test('remeasures on resize and children changes and cleans up', () => {
	const { rerender, unmount } = render(
		<CollapsibleChipGrid>
			<button>Visible</button>
			<button>Hidden</button>
		</CollapsibleChipGrid>,
	);
	positions.Hidden = 50;
	act(() => resizeCallback([], {} as ResizeObserver));
	expect(screen.getByText('Hidden').parentElement).not.toHaveAttribute('inert');
	rerender(
		<CollapsibleChipGrid>
			<button>Visible</button>
			<button>Hidden</button>
			<button>New</button>
		</CollapsibleChipGrid>,
	);
	expect(screen.getByText('New').parentElement).toHaveAttribute('inert');
	unmount();
	expect(disconnect).toHaveBeenCalled();
});
test('fallback works without ResizeObserver', () => {
	global.ResizeObserver = undefined as unknown as typeof ResizeObserver;
	render(
		<CollapsibleChipGrid>
			<button>Hidden</button>
		</CollapsibleChipGrid>,
	);
	expect(screen.getByText('Hidden').parentElement).toHaveAttribute('inert');
	positions.Hidden = 10;
	fireEvent(window, new Event('resize'));
	expect(screen.getByText('Hidden').parentElement).not.toHaveAttribute('inert');
});

test('partially clipped interactive elements become inert without touching visible neighbours', () => {
	positions.Partial = 100;
	render(
		<CollapsibleChipGrid>
			<button>Visible</button>
			<button>Partial</button>
		</CollapsibleChipGrid>,
	);
	expect(screen.getByText('Visible').closest('[inert]')).toBeNull();
	expect(screen.getByText('Partial').closest('[inert]')).not.toBeNull();
});

test('preserves consumer inert and does not rewrite unchanged inert attributes', () => {
	render(
		<CollapsibleChipGrid>
			<div inert>
				<button>Visible</button>
			</div>
			<button>Hidden</button>
		</CollapsibleChipGrid>,
	);
	const consumer = screen.getByText('Visible').parentElement!;
	const hidden = screen.getByText('Hidden').parentElement!;
	const set = jest.spyOn(hidden, 'setAttribute');
	const remove = jest.spyOn(hidden, 'removeAttribute');
	act(() => resizeCallback([], {} as ResizeObserver));
	expect(set).not.toHaveBeenCalledWith('inert', '');
	expect(remove).not.toHaveBeenCalledWith('inert');
	fireEvent.click(screen.getByRole('button', { name: 'show_all' }));
	expect(consumer).toHaveAttribute('inert');
});

test('marks textless SVG and image items using their layout', () => {
	positions[''] = 130;
	render(
		<CollapsibleChipGrid>
			<button>Visible</button>
			<svg data-testid="picture">
				<path />
			</svg>
			<Image alt="icon" src="/icon.png" width={20} height={20} />
		</CollapsibleChipGrid>,
	);
	expect(screen.getByTestId('picture').closest('[inert]')).not.toBeNull();
	expect(screen.getByAltText('icon').closest('[inert]')).not.toBeNull();
});

test('moves focus to the grid when resize removes the toggle', () => {
	let height = 200;
	jest.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => height);
	const { container } = render(
		<CollapsibleChipGrid>
			<button>Visible</button>
			<button>Hidden</button>
		</CollapsibleChipGrid>,
	);
	const toggle = screen.getByRole('button', { name: 'show_all' });
	toggle.focus();
	height = 50;
	positions.Hidden = 10;
	act(() => resizeCallback([], {} as ResizeObserver));
	expect(screen.queryByRole('button', { name: 'show_all' })).toBeNull();
	expect(container.querySelector('[id]')).toHaveFocus();
});

test('mutation observer remeasures changed nested content', async () => {
	const { waitFor } = await import('@testing-library/react');
	render(
		<CollapsibleChipGrid>
			<div>
				<button>Visible</button>
			</div>
		</CollapsibleChipGrid>,
	);
	const button = screen.getByText('Visible');
	positions.Hidden = 130;
	act(() => {
		button.textContent = 'Hidden';
	});
	await waitFor(() => expect(button.closest('[inert]')).not.toBeNull());
});
