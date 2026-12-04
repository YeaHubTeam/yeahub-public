import type { Meta, StoryObj } from '@storybook/nextjs';

import { Breakpoints } from './Catalog';

const meta = { title: 'Foundations/Breakpoints', component: Breakpoints } satisfies Meta<
	typeof Breakpoints
>;
export default meta;
export const Overview: StoryObj<typeof meta> = {};
