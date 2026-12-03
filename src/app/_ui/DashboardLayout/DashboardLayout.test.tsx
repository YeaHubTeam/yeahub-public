import { fireEvent, render, screen, within } from '@testing-library/react';

import { DashboardLayout } from './DashboardLayout';
import type { DashboardNavigationGroup } from './DashboardLayout';

jest.mock('@/shared/config', () => ({
	usePathname: () => '/questions',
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
const personal: DashboardNavigationGroup[] = [
	{ label: 'Моё обучение', items: [{ label: 'Обзор', href: '/demo-dashboard', icon: 'compass' }] },
	{ label: 'Библиотека', items: [{ label: 'Вопросы', href: '/questions', icon: 'questions' }] },
];
const lesson: DashboardNavigationGroup[] = [
	{
		label: 'Программа курса',
		items: [{ label: 'К курсу', href: '/demo-course', icon: 'arrowLeft' }],
	},
	personal[1],
];
beforeEach(() => {
	Object.defineProperty(window, 'matchMedia', {
		configurable: true,
		value: () => ({ matches: false, addEventListener: jest.fn(), removeEventListener: jest.fn() }),
	});
});
const props = {
	context: 'Кабинет',
	groups: personal,
	logo: <span>Логотип</span>,
	account: <span>Профиль</span>,
	labels,
};

test('renders personal navigation and links the library to public pages', () => {
	render(<DashboardLayout {...props}>Контент</DashboardLayout>);
	const nav = screen.getByRole('navigation', { name: 'Навигация' });
	expect(within(nav).getByRole('region', { name: 'Моё обучение' })).toBeInTheDocument();
	const library = within(nav).getByRole('region', { name: 'Библиотека' });
	expect(within(library).getByRole('link', { name: 'Вопросы' })).toHaveAttribute(
		'href',
		'/questions',
	);
	expect(within(library).getByRole('link', { name: 'Вопросы' })).toHaveAttribute(
		'aria-current',
		'page',
	);
});

test('uses context navigation in place of personal navigation', () => {
	const { rerender } = render(
		<DashboardLayout {...props} contextGroups={lesson}>
			Урок
		</DashboardLayout>,
	);
	expect(screen.getByRole('region', { name: 'Программа курса' })).toBeInTheDocument();
	expect(screen.queryByRole('link', { name: 'Обзор' })).not.toBeInTheDocument();
	expect(screen.getByRole('link', { name: 'Вопросы' })).toHaveAttribute('href', '/questions');
	rerender(<DashboardLayout {...props}>Обзор</DashboardLayout>);
	expect(screen.getByRole('link', { name: 'Обзор' })).toBeInTheDocument();
	expect(screen.queryByRole('region', { name: 'Программа курса' })).not.toBeInTheDocument();
});

test('passes caller slots and content into the existing shell', () => {
	render(<DashboardLayout {...props}>Предметное содержимое</DashboardLayout>);
	expect(screen.getByRole('banner')).toHaveTextContent('Кабинет');
	expect(screen.getByRole('banner')).toHaveTextContent('Профиль');
	expect(screen.getByRole('main')).toHaveTextContent('Предметное содержимое');
	expect(screen.getAllByText('Логотип').length).toBeGreaterThan(0);
});

test('retains the shared shell collapse behavior', () => {
	render(<DashboardLayout {...props}>Контент</DashboardLayout>);
	fireEvent.click(screen.getByRole('button', { name: 'Свернуть' }));
	expect(screen.getByRole('button', { name: 'Развернуть' })).toHaveAttribute(
		'aria-expanded',
		'false',
	);
	expect(screen.getByRole('link', { name: 'Вопросы' })).toBeInTheDocument();
});
