import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Icon } from './Icon';
import { icons } from './icons';
import type { IconName, IconSize } from './types';

const IconCatalog = () => {
	const [query, setQuery] = useState('');
	const [size, setSize] = useState<IconSize>(24);
	const [color, setColor] = useState<'black-900' | 'purple-700' | 'red-700'>('black-900');
	const names = (Object.keys(icons) as IconName[])
		.filter((name) => name.toLowerCase().includes(query.toLowerCase()))
		.sort();
	return (
		<section>
			<h1>Icon registry</h1>
			<label>
				Поиск <input value={query} onChange={(event) => setQuery(event.target.value)} />
			</label>{' '}
			<label>
				Размер{' '}
				<select value={size} onChange={(event) => setSize(Number(event.target.value) as IconSize)}>
					{[14, 16, 18, 20, 22, 24, 26, 28, 32, 34, 36, 38, 40].map((n) => (
						<option key={n}>{n}</option>
					))}
				</select>
			</label>{' '}
			<label>
				Цвет{' '}
				<select value={color} onChange={(event) => setColor(event.target.value as typeof color)}>
					<option>black-900</option>
					<option>purple-700</option>
					<option>red-700</option>
				</select>
			</label>
			<p>{names.length} icons</p>
			<div
				style={{
					display: 'grid',
					gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
					gap: 12,
				}}
			>
				{names.map((name) => (
					<div key={name} style={{ padding: 12, border: '1px solid var(--border-color)' }}>
						<Icon icon={name} size={size} color={color} />
						<br />
						<button
							type="button"
							onClick={() => {
								void navigator.clipboard?.writeText(name);
							}}
						>
							{name}
						</button>
					</div>
				))}
			</div>
		</section>
	);
};
const meta = { title: 'Icons/Icon', component: IconCatalog } satisfies Meta<typeof IconCatalog>;
export default meta;
export const Registry: StoryObj<typeof meta> = {};
