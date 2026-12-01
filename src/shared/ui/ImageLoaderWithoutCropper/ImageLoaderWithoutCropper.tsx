'use client';

import { useEffect, useRef, useState } from 'react';

import { useTranslations } from 'next-intl';

import { Accept, Extension, FileLoader } from '@/shared/ui/FileLoader';
import { Flex } from '@/shared/ui/Flex';
import { ImageWithWrapper } from '@/shared/ui/ImageWithWrapper';
import { Loader } from '@/shared/ui/Loader';

import styles from './ImageLoaderWithoutCropper.module.css';

export interface ImageLoaderWithoutCropperProps {
	changeImage: (image: string) => void;
	removeImage: () => void;
	maxMBSize?: number;
	minResolution?: { width: number; height: number };
	maxResolution?: { width: number; height: number };
	initialSrc: string | null;
	disabled?: boolean;
}
export const ImageLoaderWithoutCropper = ({
	changeImage,
	removeImage,
	maxMBSize,
	minResolution,
	maxResolution,
	initialSrc,
	disabled,
}: ImageLoaderWithoutCropperProps) => {
	const t = useTranslations('translation');
	const generation = useRef(0);
	const readerRef = useRef<FileReader | null>(null);
	const previousProps = useRef({ disabled, initialSrc });
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(false);
	useEffect(() => {
		const previous = previousProps.current;
		previousProps.current = { disabled, initialSrc };
		if ((!previous.disabled && disabled) || previous.initialSrc !== initialSrc) {
			generation.current++;
			readerRef.current?.abort();
			setLoading(false);
			setError(false);
		}
	}, [disabled, initialSrc]);
	useEffect(
		() => () => {
			generation.current++;
			readerRef.current?.abort();
		},
		[],
	);
	const upload = ([file]: File[]) => {
		if (disabled || !file) return;
		const id = ++generation.current;
		setLoading(true);
		setError(false);
		const fail = () => {
			if (id === generation.current) {
				setLoading(false);
				setError(true);
			}
		};
		readerRef.current?.abort();
		const reader = new FileReader();
		readerRef.current = reader;
		reader.onerror = fail;
		reader.onload = () => {
			if (id !== generation.current) return;
			if (typeof reader.result !== 'string') return fail();
			const src = reader.result;
			const image = new window.Image();
			image.onerror = fail;
			image.onload = () => {
				if (id !== generation.current) return;
				if (
					(minResolution &&
						(image.width < minResolution.width || image.height < minResolution.height)) ||
					(maxResolution &&
						(image.width > maxResolution.width || image.height > maxResolution.height))
				)
					return fail();
				changeImage(src);
				setLoading(false);
			};
			image.src = src;
		};
		reader.readAsDataURL(file);
	};
	return (
		<Flex className={styles['picture-wrapper']} gap="32">
			<Flex className={styles['picture-block']} gap="8" direction="column">
				{loading ? (
					<Loader hasText={false} className={styles.loader} />
				) : (
					<ImageWithWrapper src={initialSrc} alt={t('image_loader.image')} className={styles.img} />
				)}
				{!loading && initialSrc && (
					<button
						type="button"
						className={styles['delete-btn']}
						disabled={disabled}
						onClick={() => {
							generation.current++;
							readerRef.current?.abort();
							setLoading(false);
							setError(false);
							removeImage();
						}}
					>
						{t('image_loader.delete')}
					</button>
				)}
				{error && <span role="alert">{t('image_loader.error')}</span>}
			</Flex>
			<div className={styles['file-loader-wrapper']}>
				<FileLoader
					disabled={disabled}
					className={styles['file-loader']}
					maxFileMBSize={maxMBSize}
					accept={Accept.IMAGE}
					fileTypeText={t('image_loader.image')}
					extensionsText={Extension.IMAGE}
					onChange={upload}
				/>
			</div>
		</Flex>
	);
};
