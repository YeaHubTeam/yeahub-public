import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Counter } from './Counter';

const Example = ({ maxCount = 5 }: { maxCount?: number }) => {
	const [count, setCount] = useState(1);
	return <Counter count={count} onChange={setCount} maxCount={maxCount} />;
};
const meta = { title: 'UI/Numeric Input/Counter', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
export const Interactive: StoryObj<typeof meta> = {};
