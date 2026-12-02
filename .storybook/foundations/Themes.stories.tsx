import type { Meta, StoryObj } from '@storybook/nextjs';

import { Themes } from './Catalog';

const meta = { title: 'Foundations/Themes', component: Themes } satisfies Meta<typeof Themes>;
export default meta;
export const Overview: StoryObj<typeof meta> = {};
