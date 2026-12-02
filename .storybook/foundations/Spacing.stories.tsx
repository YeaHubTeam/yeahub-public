import type { Meta, StoryObj } from '@storybook/nextjs';

import { Spacing } from './Catalog';

const meta = { title: 'Foundations/Spacing', component: Spacing } satisfies Meta<typeof Spacing>;
export default meta;
export const Overview: StoryObj<typeof meta> = {};
