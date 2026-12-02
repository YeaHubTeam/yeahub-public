import type { Meta, StoryObj } from '@storybook/nextjs';

import alarm from '@/shared/assets/images/alarm.png';
import platform from '@/shared/assets/images/platform.webp';

import { Banner } from './Banner';
import { BannerSkeleton } from './Banner.skeleton';

const meta = {
	title: 'UI/Images & Profile/Banner',
	component: Banner,
	args: { img: alarm, title: 'Существующий баннер', alt: '' },
} satisfies Meta<typeof Banner>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Platform: Story = {
	args: { img: platform, imageVariant: 'platform', description: 'Дополнительное описание' },
};
export const Violet: Story = {
	args: { color: 'violet', buttonLabel: 'Подробнее', onButtonClick: () => {} },
};
export const Skeleton: Story = { render: () => <BannerSkeleton showDescription showButton /> };
