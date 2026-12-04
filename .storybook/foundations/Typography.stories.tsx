import type { Meta, StoryObj } from '@storybook/nextjs';

import { Typography } from './Catalog';

const meta = { title: 'Foundations/Typography', component: Typography } satisfies Meta<
	typeof Typography
>;
export default meta;
export const Overview: StoryObj<typeof meta> = {};
