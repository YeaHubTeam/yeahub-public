import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Chip } from './Chip';
import { ChipSkeleton } from './Chip.skeleton';

const meta = {
	title: 'UI/Data Display/Chip',
	component: Chip,
	args: { label: 'Навык' },
} satisfies Meta<typeof Chip>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Variants: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
			{(['primary', 'outlined', 'accent'] as const).map((theme) => (
				<Chip key={theme} label={theme} theme={theme} />
			))}
			<Chip variant="big" label="big" />
			<Chip active label="active" />
			<Chip activeInverse label="activeInverse" />
			<Chip disabled label="disabled" />
		</div>
	),
};
export const Interactive: Story = {
	render: function Render(args) {
		const [active, setActive] = useState(false);
		const [visible, setVisible] = useState(true);
		return visible ? (
			<Chip
				{...args}
				active={active}
				onClick={() => setActive(!active)}
				onDelete={() => setVisible(false)}
			/>
		) : (
			<button type="button" onClick={() => setVisible(true)}>
				Восстановить
			</button>
		);
	},
};
export const Skeleton: Story = { render: () => <ChipSkeleton /> };
