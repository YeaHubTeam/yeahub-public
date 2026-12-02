import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';

const meta = { title: 'UI/Button', component: Button, args: { children: 'Кнопка' } } satisfies Meta<
	typeof Button
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Outline: Story = { args: { variant: 'outline' } };
export const Destructive: Story = { args: { variant: 'destructive' } };
export const Small: Story = { args: { size: 'small' } };
export const Large: Story = { args: { size: 'large' } };
export const Disabled: Story = { args: { disabled: true } };
export const WithIcon: Story = { args: { preffix: <Icon icon="check" /> } };
