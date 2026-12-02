import type { Meta, StoryObj } from '@storybook/nextjs';

import { Borders } from './Catalog';

const meta = { title: 'Foundations/Borders & Radius', component: Borders } satisfies Meta<
	typeof Borders
>;
export default meta;
export const Overview: StoryObj<typeof meta> = {};
