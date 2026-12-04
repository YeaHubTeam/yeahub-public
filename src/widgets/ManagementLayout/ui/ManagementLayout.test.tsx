import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { ManagementLayout } from './ManagementLayout';
import type { ManagementNavigationGroup } from './ManagementLayout';

let pathname = '/questions';
jest.mock('@/shared/config', () => ({
	usePathname: () => pathname,
	Link: ({ href, children, ...props }: React.ComponentProps<'a'>) => (
		<a href={href} {...props}>
			{children}
		</a>
	),
}));

const labels = {
	navigation: 'Навигация',
	breadcrumbs: 'Путь',
	openMenu: 'Открыть меню',
	expandSidebar: 'Развернуть',
	collapseSidebar: 'Свернуть',
	publicPlatform: 'Платформа',
};
const groups = [
	{
		label: 'Основное',
		items: [{ label: 'Вопросы', href: '/questions', icon: 'questions' as const }],
	},
];
let change: ((event: { matches: boolean }) => void) | undefined;
let matches = false;
const remove = jest.fn();
beforeEach(() => {
	pathname = '/questions';
	matches = false;
	Object.defineProperty(window, 'matchMedia', {
		configurable: true,
		value: () => ({
			get matches() {
				return matches;
			},
			addEventListener: (_: string, callback: typeof change) => {
				change = callback;
			},
			removeEventListener: remove,
		}),
	});
});
afterEach(() => {
	change = undefined;
});
const view = (menu: ManagementNavigationGroup[] = groups) =>
	render(
		<ManagementLayout context="Mentor" groups={menu} logo="Logo" labels={labels}>
			Content
		</ManagementLayout>,
	);

test('marks active link and collapses and expands with accessible controls', () => {
	view();
	const nav = screen.getByRole('navigation', { name: 'Навигация' });
	expect(within(nav).getByRole('link', { name: 'Вопросы' })).toHaveAttribute(
		'aria-current',
		'page',
	);
	fireEvent.click(screen.getByRole('button', { name: 'Свернуть' }));
	expect(screen.getByRole('button', { name: 'Развернуть' })).toHaveAttribute(
		'aria-expanded',
		'false',
	);
	expect(within(nav).getByRole('link', { name: 'Вопросы' })).toBeVisible();
	fireEvent.click(screen.getByRole('button', { name: 'Развернуть' }));
	expect(screen.getByRole('button', { name: 'Свернуть' })).toHaveAttribute('aria-expanded', 'true');
});

test('renders caller-provided menu', () => {
	view([{ label: 'Admin', items: [{ label: 'Users', href: '/users', icon: 'student' }] }]);
	expect(screen.getByRole('link', { name: 'Users' })).toBeInTheDocument();
	expect(screen.queryByRole('link', { name: 'Вопросы' })).not.toBeInTheDocument();
});

test('opens mobile drawer, closes on route selection and on desktop breakpoint, and cleans up listener', () => {
	const { unmount } = view();
	fireEvent.click(screen.getByRole('button', { name: 'Открыть меню' }));
	let dialog = screen.getByRole('dialog');
	fireEvent.click(within(dialog).getByRole('link', { name: 'Вопросы' }));
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	fireEvent.click(screen.getByRole('button', { name: 'Открыть меню' }));
	dialog = screen.getByRole('dialog');
	expect(dialog).toBeInTheDocument();
	matches = true;
	fireEvent(window, new Event('resize'));
	act(() => {
		change?.({ matches: true });
	});
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	unmount();
	expect(remove).toHaveBeenCalled();
});

test('mobile navigation closes with Escape and restores focus', () => {
	view();
	const opener = screen.getByRole('button', { name: 'Открыть меню' });
	opener.focus();
	fireEvent.click(opener);
	expect(screen.getByRole('dialog')).toBeInTheDocument();
	fireEvent.keyDown(document, { key: 'Escape' });
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	expect(opener).toHaveFocus();
});

test('closes on a route change outside the sidebar', () => {
	const { rerender } = view();
	fireEvent.click(screen.getByRole('button', { name: 'Открыть меню' }));
	expect(screen.getByRole('dialog')).toBeInTheDocument();
	pathname = '/other';
	rerender(
		<ManagementLayout context="Mentor" groups={groups} logo="Logo" labels={labels}>
			Content
		</ManagementLayout>,
	);
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('does not open a drawer at the desktop breakpoint', () => {
	matches = true;
	view();
	fireEvent.click(screen.getByRole('button', { name: 'Открыть меню' }));
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('moves focus to the desktop toggle when the mobile drawer closes at the breakpoint', () => {
	let frame: FrameRequestCallback | undefined;
	const raf = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
		frame = callback;
		return 1;
	});
	view();
	fireEvent.click(screen.getByRole('button', { name: 'Открыть меню' }));
	const dialog = screen.getByRole('dialog');
	within(dialog).getByRole('button', { name: 'Закрыть панель' }).focus();
	matches = true;
	act(() => change?.({ matches: true }));
	act(() => frame?.(0));
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	expect(screen.getByRole('button', { name: 'Свернуть' })).toHaveFocus();
	raf.mockRestore();
});
