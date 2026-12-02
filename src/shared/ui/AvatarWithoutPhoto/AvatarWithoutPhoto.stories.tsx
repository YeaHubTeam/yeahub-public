import type { Meta, StoryObj } from '@storybook/nextjs';

import { AvatarWithoutPhoto } from './AvatarWithoutPhoto';

const meta = {
	title: 'UI/Images & Profile/AvatarWithoutPhoto',
	component: AvatarWithoutPhoto,
} satisfies Meta<typeof AvatarWithoutPhoto>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
