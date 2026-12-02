import type { Meta, StoryObj } from '@storybook/nextjs';

import { AppLogoSkeleton } from './AppLogo.skeleton';

const meta = {
	title: 'UI/Images & Profile/AppLogo',
	component: AppLogoSkeleton,
	parameters: {
		docs: {
			description: {
				component:
					'Skeleton доступен в Storybook. Async AppLogo требует серверного request context next-intl.',
			},
		},
	},
} satisfies Meta<typeof AppLogoSkeleton>;
export default meta;
type Story = StoryObj<typeof meta>;
export const HeaderSkeleton: Story = {};
export const SidebarOpenSkeleton: Story = { args: { isOpen: true } };
export const FooterSkeleton: Story = { args: { navigationFooter: true } };
