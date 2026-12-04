import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { BaseFilterSection } from './BaseFilterSection';

type Options = { variant?: 'base' | 'accent'; disabled?: boolean; isAllActive?: boolean };
const Example = ({ variant = 'base', disabled = false, isAllActive = false }: Options) => {
	const [selected, setSelected] = useState('one');
	return (
		<BaseFilterSection
			title="Фильтры"
			variant={variant}
			disabled={disabled}
			isAllActive={isAllActive}
			data={[
				{ id: 'one', title: 'Первый', active: selected === 'one', iconName: 'check' },
				{ id: 'two', title: 'Второй', active: selected === 'two' },
				{ id: 'three', title: 'Недоступно', disabled: true, tooltip: 'Недоступный фильтр' },
			]}
			onClick={setSelected}
		/>
	);
};
const meta = { title: 'UI/Filters/BaseFilterSection', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Base: Story = {};
export const Accent: Story = { args: { variant: 'accent' } };
export const Disabled: Story = { args: { disabled: true } };
export const AllActive: Story = { args: { isAllActive: true } };
