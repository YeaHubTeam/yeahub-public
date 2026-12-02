import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import type { SortOrder } from '@/shared/libs/app';

import { OrderFilter } from './OrderFilter';

const Example = () => {
	const [selected, setSelected] = useState<SortOrder>();
	return <OrderFilter selectedOrder={selected} changeOrder={setSelected} />;
};
const meta = { title: 'UI/Filters/OrderFilter', component: Example } satisfies Meta<typeof Example>;
export default meta;
export const Interactive: StoryObj<typeof meta> = {};
