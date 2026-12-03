import type { Meta, StoryObj } from '@storybook/nextjs';
import { userEvent, within } from 'storybook/test';

import { Link } from '@/shared/config';
import { AppLogoContent } from '@/shared/ui/AppLogo';

import { ManagementLayout } from './ManagementLayout';

const labels = {
	navigation: 'Навигация',
	breadcrumbs: 'Навигационная цепочка',
	openMenu: 'Открыть меню',
	expandSidebar: 'Развернуть меню',
	collapseSidebar: 'Свернуть меню',
	publicPlatform: 'На платформу',
};
const mentor = [
	{
		label: 'Рабочая область',
		items: [
			{ label: 'Вопросы', href: '/questions', icon: 'questions' as const },
			{ label: 'Календарь', href: '/calendar', icon: 'calendar' as const },
		],
	},
];
const admin = [
	{
		label: 'Управление',
		items: [{ label: 'Пользователи', href: '/users', icon: 'student' as const }],
	},
];
const logo = (
	<Link href="/" aria-label="YeaHub" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
		<AppLogoContent alt="YeaHub" />
	</Link>
);
const meta = {
	title: 'Widgets/ManagementLayout',
	component: ManagementLayout,
	parameters: {
		layout: 'fullscreen',
		nextjs: { appDirectory: true, navigation: { pathname: '/questions' } },
	},
	args: {
		context: 'Mentor',
		groups: mentor,
		labels,
		logo,
		account: 'Аккаунт',
		children: <p>Содержимое рабочей области</p>,
	},
} satisfies Meta<typeof ManagementLayout>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Mentor: Story = { globals: { viewport: { value: 'desktop', isRotated: false } } };
export const Admin: Story = { ...Mentor, args: { context: 'Admin', groups: admin } };
export const Collapsed: Story = {
	play: async ({ canvasElement }) => {
		await userEvent.click(
			within(canvasElement).getByRole('button', { name: labels.collapseSidebar }),
		);
	},
};
export const LongMenu: Story = {
	args: {
		groups: [
			{
				label: 'Навигация',
				items: Array.from({ length: 30 }, (_, index) => ({
					label: `Пункт ${index + 1}`,
					href: `/example-${index}`,
					icon: 'questions' as const,
				})),
			},
		],
	},
};
export const Mobile: Story = { globals: { viewport: { value: 'mobile1', isRotated: false } } };
export const MobileOpen: Story = {
	...Mobile,
	play: async ({ canvasElement }) => {
		await userEvent.click(within(canvasElement).getByRole('button', { name: labels.openMenu }));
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
