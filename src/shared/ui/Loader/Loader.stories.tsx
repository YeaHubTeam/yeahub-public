import type { Meta, StoryObj } from '@storybook/nextjs';

import { Loader } from './Loader';

const meta = { title: 'UI/Feedback/Loader', component: Loader } satisfies Meta<typeof Loader>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const WithoutText: Story = { args: { hasText: false } };
