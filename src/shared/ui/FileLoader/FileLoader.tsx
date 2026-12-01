'use client';

import { DragEvent, useEffect, useRef, useState } from 'react';

import Image from 'next/image';

import classNames from 'classnames';
import { useTranslations } from 'next-intl';

import Gallery from '@/shared/assets/images/gallery.avif';
import { Flex } from '@/shared/ui/Flex';
import { Text } from '@/shared/ui/Text';

import styles from './FileLoader.module.css';
import { Accept, Extension } from './types';
import { useDragAndDrop } from './useDragAndDrop';

export interface FileLoaderProps {
	accept: Accept;
	multiply?: boolean;
	maxFileMBSize?: number;
	fileTypeText: string;
	className?: string;
	extensionsText: Extension;
	onChange: (files: File[]) => void;
	isDragDropEnabled?: boolean;
	disabled?: boolean;
	onReject?: (files: File[]) => void;
}
const accepts = (file: File, accept: string) =>
	accept.split(',').some((raw) => {
		const rule = raw.trim().toLowerCase();
		if (!rule) return false;
		if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
		if (rule.endsWith('/*')) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
		if (rule.includes('/')) return file.type.toLowerCase() === rule;
		return file.name.toLowerCase().endsWith(`.${rule}`);
	});
export const FileLoader = ({
	className,
	accept,
	fileTypeText,
	maxFileMBSize,
	extensionsText,
	multiply = false,
	onChange,
	isDragDropEnabled = true,
	disabled = false,
	onReject,
}: FileLoaderProps) => {
	const inputRef = useRef<HTMLInputElement>(null);
	const [files, setFiles] = useState<File[]>([]);
	const { isDragActive, onDragLeave, onDragOverAndEnter, handleIsDragActive, handleUploader } =
		useDragAndDrop(inputRef);
	const [rejected, setRejected] = useState(false);
	const t = useTranslations('translation');
	useEffect(() => {
		if (disabled || !isDragDropEnabled) handleIsDragActive(false);
	}, [disabled, isDragDropEnabled, handleIsDragActive]);
	const process = (incoming: File[]) => {
		if (disabled) return;
		const allowed = incoming.filter(
			(file) =>
				accepts(file, accept) &&
				(maxFileMBSize == null || file.size <= maxFileMBSize * 1024 * 1024),
		);
		const denied = incoming.filter((file) => !allowed.includes(file));
		setRejected(denied.length > 0);
		if (denied.length) onReject?.(denied);
		if (!allowed.length) return;
		const next = multiply ? [...files, ...allowed] : [allowed[0]];
		setFiles(next);
		onChange(next);
	};
	const drop = (event: DragEvent<HTMLDivElement>) => {
		event.preventDefault();
		handleIsDragActive(false);
		if (isDragDropEnabled && !disabled) process(Array.from(event.dataTransfer.files));
	};
	return (
		<Flex
			direction="column"
			justify="center"
			align="center"
			gap="12"
			role="button"
			tabIndex={disabled ? -1 : 0}
			aria-disabled={disabled}
			aria-label={`${t('file_loader.link')} ${fileTypeText}`}
			onClick={() => {
				if (!disabled) handleUploader();
			}}
			onKeyDown={(event) => {
				if (!disabled && (event.key === 'Enter' || event.key === ' ')) {
					event.preventDefault();
					handleUploader();
				}
			}}
			onDrop={drop}
			onDragOver={(event) => {
				event.preventDefault();
				if (!disabled && isDragDropEnabled) onDragOverAndEnter(event);
			}}
			onDragEnter={(event) => {
				event.preventDefault();
				if (!disabled && isDragDropEnabled) onDragOverAndEnter(event);
			}}
			onDragLeave={onDragLeave}
			className={classNames(
				styles['file-upload-container'],
				{ [styles.active]: isDragActive, [styles.disabled]: disabled },
				className,
			)}
		>
			{isDragDropEnabled && (
				<>
					<Image src={Gallery} width={32} height={32} alt="" />
					<Flex align="center" gap="4" justify="center" wrap="wrap">
						<Text variant="body2" color="purple-700">
							{t('file_loader.link')}
						</Text>
						<Text variant="body2" color="black-500">
							{t('file_loader.text')} {fileTypeText}
						</Text>
					</Flex>
					<Text variant="body1" color="black-300">
						{extensionsText}
						{maxFileMBSize != null && ` (${t('file_loader.limit', { maxFileMBSize })})`}
					</Text>
				</>
			)}
			{rejected && <span role="alert">{t('file_loader.invalid')}</span>}
			<input
				type="file"
				tabIndex={-1}
				accept={accept
					.split(',')
					.map((rule) => (rule.trim() === 'avif' ? '.avif' : rule.trim()))
					.join(',')}
				ref={inputRef}
				className={styles['file-input']}
				disabled={disabled}
				multiple={multiply}
				onClick={(event) => event.stopPropagation()}
				onChange={(event) => {
					process(Array.from(event.currentTarget.files ?? []));
					event.currentTarget.value = '';
				}}
			/>
		</Flex>
	);
};
