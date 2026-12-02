import type { Meta, StoryObj } from '@storybook/nextjs';

import { Indicator } from './Indicator';

const meta = { title: 'UI/Data Display/Indicator', component: Indicator } satisfies Meta<
	typeof Indicator
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Red: Story = {};
export const Purple: Story = { args: { variant: 'purple' } };
