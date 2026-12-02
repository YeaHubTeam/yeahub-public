import type { Meta, StoryObj } from '@storybook/nextjs';

import { Slider } from './Slider';

const meta = {
	title: 'UI/Numeric Input/Slider',
	component: Slider,
	args: {
		children: [1, 2, 3, 4].map((n) => (
			<div key={n} style={{ width: 180, padding: 20 }}>
				Слайд {n}
			</div>
		)),
	},
} satisfies Meta<typeof Slider>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
