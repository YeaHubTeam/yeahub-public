import type { Meta, StoryObj } from '@storybook/nextjs';

import { Colors } from './Catalog';

const meta = { title: 'Foundations/Colors', component: Colors } satisfies Meta<typeof Colors>;
export default meta;
export const Overview: StoryObj<typeof meta> = {};
