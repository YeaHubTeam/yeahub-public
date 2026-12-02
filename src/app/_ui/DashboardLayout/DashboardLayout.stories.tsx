import type { Meta, StoryObj } from '@storybook/nextjs';
import { userEvent, within } from 'storybook/test';

import { Link } from '@/shared/config';
import { AppLogoContent } from '@/shared/ui/AppLogo';

import { DashboardLayout } from './DashboardLayout';
import type { DashboardNavigationGroup } from './DashboardLayout';

const labels = {
	navigation: 'Навигация',
	breadcrumbs: 'Навигационная цепочка',
	openMenu: 'Открыть меню',
	expandSidebar: 'Развернуть меню',
	collapseSidebar: 'Свернуть меню',
	publicPlatform: 'На платформу',
};
// These sample destinations illustrate future navigation and are not production routes.
const personal: DashboardNavigationGroup[] = [
	{
		label: 'Моё обучение',
		items: [
			{ label: 'Обзор', href: '/demo-dashboard', icon: 'compass' },
			{ label: 'Roadmaps', href: '/demo-roadmaps', icon: 'list' },
			{ label: 'Мои курсы', href: '/demo-courses', icon: 'collection' },
			{ label: 'Домашние задания', href: '/demo-homework', icon: 'notePencil' },
			{ label: 'Экзамены', href: '/demo-exams', icon: 'checkList' },
			{ label: 'Прогресс', href: '/demo-progress', icon: 'graphUp' },
			{ label: 'Календарь', href: '/demo-calendar', icon: 'calendar' },
		],
	},
	{
		label: 'Библиотека',
		items: [
			{ label: 'Вопросы', href: '/questions', icon: 'questions' },
			{ label: 'Задачи', href: '/tasks', icon: 'clipboardText' },
			{ label: 'Материалы', href: '/resources', icon: 'collection' },
		],
	},
];
const lesson: DashboardNavigationGroup[] = [
	{
		label: 'Программа курса',
		items: [
			{ label: 'К курсу', href: '/demo-course', icon: 'arrowLeft' },
			{ label: 'Урок 1', href: '/demo-lesson', icon: 'list' },
			{ label: 'Личный кабинет', href: '/demo-dashboard', icon: 'compass' },
		],
	},
	personal[1],
];
const logo = (
	<Link href="/" aria-label="YeaHub" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
		<AppLogoContent alt="YeaHub" />
	</Link>
);
const meta = {
	title: 'Layouts/DashboardLayout',
	component: DashboardLayout,
	parameters: {
		layout: 'fullscreen',
		nextjs: { appDirectory: true, navigation: { pathname: '/demo-dashboard' } },
	},
	args: {
		context: 'Личный кабинет',
		groups: personal,
		logo,
		labels,
		account: 'Аккаунт · профиль',
		children: <p>Содержимое личного кабинета</p>,
	},
} satisfies Meta<typeof DashboardLayout>;
export default meta;
type Story = StoryObj<typeof meta>;
export const DashboardDesktop: Story = {
	globals: { viewport: { value: 'desktop', isRotated: false } },
};
export const Collapsed: Story = {
	...DashboardDesktop,
	play: async ({ canvasElement }) => {
		await userEvent.click(
			within(canvasElement).getByRole('button', { name: labels.collapseSidebar }),
		);
	},
};
export const LessonContext: Story = {
	...DashboardDesktop,
	args: { contextGroups: lesson, context: 'Курс', children: <p>Содержимое урока</p> },
};
export const Mobile: Story = { globals: { viewport: { value: 'mobile1', isRotated: false } } };
export const MobileOpen: Story = {
	...Mobile,
	play: async ({ canvasElement }) => {
		await userEvent.click(within(canvasElement).getByRole('button', { name: labels.openMenu }));
	},
};
export const LessonMobile: Story = { ...Mobile, args: { contextGroups: lesson, context: 'Курс' } };
export const LongMenu: Story = {
	args: {
		groups: [
			{
				label: 'Навигация',
				items: Array.from({ length: 30 }, (_, index) => ({
					label: `Пункт ${index + 1}`,
					href: `/demo-${index}`,
					icon: 'list' as const,
				})),
			},
		],
	},
};
export const WideContent: Story = {
	args: {
		children: (
			<div style={{ overflowX: 'auto' }}>
				<div style={{ minWidth: 1400 }}>Широкое содержимое</div>
			</div>
		),
	},
};
