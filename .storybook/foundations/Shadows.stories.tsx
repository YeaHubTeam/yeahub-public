import type { Meta, StoryObj } from '@storybook/nextjs';

import { Shadows } from './Catalog';

const meta = { title: 'Foundations/Shadows', component: Shadows } satisfies Meta<typeof Shadows>;
export default meta;
export const Overview: StoryObj<typeof meta> = {};
