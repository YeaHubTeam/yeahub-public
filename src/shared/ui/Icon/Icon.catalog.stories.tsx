import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import type { Pallete } from '@/shared/libs';

import { Icon } from './Icon';
import { icons } from './icons';
import type { IconName, IconSize } from './types';

const palette = [
	'purple-950',
	'purple-900',
	'purple-800',
	'purple-700',
	'purple-600',
	'purple-500',
	'purple-400',
	'purple-300',
	'purple-200',
	'purple-100',
	'purple-50',
	'red-900',
	'red-800',
	'red-700',
	'red-600',
	'red-500',
	'red-400',
	'red-300',
	'red-200',
	'red-100',
	'red-25',
	'yellow-900',
	'yellow-800',
	'yellow-700',
	'yellow-600',
	'yellow-500',
	'yellow-400',
	'yellow-300',
	'yellow-200',
	'green-1000',
	'green-900',
	'green-800',
	'green-750',
	'green-700',
	'green-600',
	'green-500',
	'green-400',
	'green-300',
	'green-200',
	'green-100',
	'green-007',
	'black-1000',
	'black-900',
	'black-850',
	'black-800',
	'black-700',
	'black-600',
	'black-500',
	'black-400',
	'black-300',
	'black-200',
	'black-150',
	'black-100',
	'black-50',
	'black-30',
	'black-25',
	'white-900',
] satisfies Pallete[];

const IconCatalog = () => {
	const [query, setQuery] = useState('');
	const [size, setSize] = useState<IconSize>(24);
	const [color, setColor] = useState<Pallete>('black-900');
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
					{palette.map((name) => (
						<option key={name}>{name}</option>
					))}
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
