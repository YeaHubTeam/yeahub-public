import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';

import { Tooltip } from './Tooltip';

const meta = {
	title: 'UI/Overlays/Tooltip',
	component: Tooltip,
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'Offer concise feedback or brief information about interface controls when the user interacts with them.',
			},
		},
	},
	argTypes: {
		title: { control: 'text', name: '🔗 title' },
		children: { control: false },
		ariaLabel: { control: false },
		className: { control: false },
	},
	args: {
		title: 'Подсказка при наведении и фокусе',
		children: <Button>Наведение или фокус</Button>,
	},
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Red: Story = { args: { color: 'red' } };
export const Bottom: Story = { args: { placement: 'bottom' } };
export const Hidden: Story = { args: { shouldShowTooltip: false } };

export const RichContent: Story = {
	args: {
		title: (
			<div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
				<div>
					Тестирование <Icon icon="arrowRight" />
				</div>
				<span>Пройдено</span>
			</div>
		),
		children: <Button variant="tertiary">Hover me</Button>,
	},
};
