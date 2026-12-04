import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import sample from '@/shared/assets/images/skills/html.png';

import { ImageLoaderWithoutCropper } from './ImageLoaderWithoutCropper';
import { ImageLoaderWithoutCropperSkeleton } from './ImageLoaderWithoutCropper.skeleton';

const Example = ({
	initial = false,
	disabled = false,
}: {
	initial?: boolean;
	disabled?: boolean;
}) => {
	const [value, setValue] = useState<string | null>(initial ? sample.src : null);
	return (
		<ImageLoaderWithoutCropper
			initialSrc={value}
			changeImage={setValue}
			removeImage={() => setValue(null)}
			disabled={disabled}
			maxMBSize={2}
			minResolution={{ width: 50, height: 50 }}
		/>
	);
};
const meta = { title: 'UI/Upload/ImageLoaderWithoutCropper', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Initial: Story = { args: { initial: true } };
export const Disabled: Story = { args: { disabled: true, initial: true } };
export const Skeleton: Story = { render: () => <ImageLoaderWithoutCropperSkeleton /> };
