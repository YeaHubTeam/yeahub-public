import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { SearchInput } from './SearchInput';

const Example = ({
	widthVariant = 'full',
	searchDelayMs = 0,
}: {
	widthVariant?: 'full' | 'compact';
	searchDelayMs?: number;
}) => {
	const [query, setQuery] = useState('');
	return (
		<>
			<SearchInput widthVariant={widthVariant} searchDelayMs={searchDelayMs} onSearch={setQuery} />
			<p>Запрос: {query}</p>
		</>
	);
};
const meta = { title: 'UI/Filters/SearchInput', component: Example } satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Compact: Story = { args: { widthVariant: 'compact', searchDelayMs: 300 } };
