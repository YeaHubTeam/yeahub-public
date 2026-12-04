import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { FileLoader } from './FileLoader';
import { FileLoaderSkeleton } from './FileLoader.skeleton';
import { Accept, Extension } from './types';

const Example = ({
	multiple = false,
	disabled = false,
	drag = true,
}: {
	multiple?: boolean;
	disabled?: boolean;
	drag?: boolean;
}) => {
	const [files, setFiles] = useState<File[]>([]);
	const [rejected, setRejected] = useState(0);
	return (
		<>
			<FileLoader
				accept={Accept.IMAGE}
				extensionsText={Extension.IMAGE}
				fileTypeText="изображение"
				maxFileMBSize={2}
				multiply={multiple}
				disabled={disabled}
				isDragDropEnabled={drag}
				onChange={setFiles}
				onReject={(items) => setRejected(items.length)}
			/>
			<p>
				Выбрано: {files.map((file) => file.name).join(', ') || 'нет'}; отклонено: {rejected}
			</p>
		</>
	);
};
const meta = {
	title: 'UI/Upload/FileLoader',
	component: Example,
	parameters: {
		docs: {
			description: { component: 'Выберите или перетащите локальный файл. Данные не отправляются.' },
		},
	},
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Multiple: Story = { args: { multiple: true } };
export const Disabled: Story = { args: { disabled: true } };
export const NoDrag: Story = { args: { drag: false } };
export const Skeleton: Story = { render: () => <FileLoaderSkeleton isDragDropEnabled /> };
