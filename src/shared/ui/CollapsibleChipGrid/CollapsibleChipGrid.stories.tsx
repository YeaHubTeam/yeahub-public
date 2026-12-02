import type { Meta, StoryObj } from '@storybook/nextjs';

import { Chip } from '@/shared/ui/Chip';

import { CollapsibleChipGrid } from './CollapsibleChipGrid';

const meta = {
	title: 'UI/Data Display/CollapsibleChipGrid',
	component: CollapsibleChipGrid,
	args: {
		children: Array.from({ length: 24 }, (_, index) => (
			<Chip key={index} label={`Элемент ${index + 1}`} onClick={() => {}} />
		)),
	},
	decorators: [
		(Story) => (
			<div style={{ width: 350, maxWidth: '100%' }}>
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof CollapsibleChipGrid>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
