import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import sample from '@/shared/assets/images/skills/html.png';

import { ImageLoader } from './ImageLoader';
import { ImageLoaderSkeleton } from './ImageLoader.skeleton';

const Example = ({
	initial = false,
	loading = false,
}: {
	initial?: boolean;
	loading?: boolean;
}) => {
	const [value, setValue] = useState<string | null>(initial ? sample.src : null);
	return (
		<>
			<ImageLoader
				initialSrc={value}
				setValue={setValue}
				maxMBSize={2}
				minResolution={{ width: 50, height: 50 }}
				cropper={{ aspectRatio: 1, title: 'Обрезка', description: 'Выберите область изображения' }}
				isLoading={loading}
			/>
			<p>{value ? 'Изображение выбрано' : 'Изображение не выбрано'}</p>
		</>
	);
};
const meta = {
	title: 'UI/Upload/ImageLoader',
	component: Example,
	parameters: {
		docs: {
			description: {
				component: 'Локальный выбор, обрезка и удаление изображения без загрузки на сервер.',
			},
		},
	},
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Initial: Story = { args: { initial: true } };
export const Loading: Story = { args: { loading: true } };
export const Skeleton: Story = { render: () => <ImageLoaderSkeleton /> };
