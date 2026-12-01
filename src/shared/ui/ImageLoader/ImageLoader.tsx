'use client';

import { useEffect, useRef, useState } from 'react';

import Image from 'next/image';

import classNames from 'classnames';
import { useTranslations } from 'next-intl';
import { Cropper, type ReactCropperElement } from 'react-cropper';

import { AvatarWithoutPhoto } from '@/shared/ui/AvatarWithoutPhoto';
import { Button } from '@/shared/ui/Button';
import { Accept, Extension, FileLoader } from '@/shared/ui/FileLoader';
import { Flex } from '@/shared/ui/Flex';
import { Loader } from '@/shared/ui/Loader';
import { Modal } from '@/shared/ui/Modal';
import { Text } from '@/shared/ui/Text';

import styles from './ImageLoader.module.css';
import './ImageLoaderCropper.css';

export interface ImageLoaderProps {
	setValue?: (image: string | null) => void;
	cropper?: { aspectRatio: number; title: string; description: string };
	maxMBSize?: number;
	minResolution?: { width: number; height: number };
	maxResolution?: { width: number; height: number };
	initialSrc: string | null;
	isLoading?: boolean;
	isPopover?: boolean;
	isOpenProp?: boolean;
	onClose?: () => void;
}
export const ImageLoader = ({
	setValue,
	cropper,
	maxMBSize,
	minResolution,
	maxResolution,
	initialSrc,
	isLoading,
	isPopover = false,
	isOpenProp = false,
	onClose,
}: ImageLoaderProps) => {
	const t = useTranslations('translation');
	const [source, setSource] = useState<string | null>(null);
	const [cropped, setCropped] = useState<string | null>(null);
	const [confirmed, setConfirmed] = useState<string | null>(initialSrc);
	const [error, setError] = useState<string | null>(null);
	const [deleted, setDeleted] = useState(false);
	const uploaderRef = useRef<HTMLDivElement>(null);
	const [loading, setLoading] = useState(false);
	const [isCropOpen, setIsCropOpen] = useState(false);
	const cropRef = useRef<ReactCropperElement>(null);
	const generation = useRef(0);
	const readerRef = useRef<FileReader | null>(null);
	const previousProps = useRef({ initialSrc, isOpenProp });
	useEffect(() => {
		const previous = previousProps.current;
		previousProps.current = { initialSrc, isOpenProp };
		if (previous.initialSrc !== initialSrc) {
			generation.current++;
			readerRef.current?.abort();
			setConfirmed(initialSrc);
			setDeleted(false);
			setLoading(false);
			setSource(null);
			setCropped(null);
			setError(null);
			setIsCropOpen(false);
		} else if (previous.isOpenProp && !isOpenProp) {
			generation.current++;
			readerRef.current?.abort();
			setLoading(false);
			setSource(null);
			setCropped(null);
			setError(null);
			setIsCropOpen(false);
		}
	}, [initialSrc, isOpenProp]);
	useEffect(
		() => () => {
			generation.current++;
			readerRef.current?.abort();
		},
		[],
	);
	const displayedSource = source ?? (isOpenProp ? initialSrc : null);
	const cropGeneration = generation.current;
	const close = () => {
		generation.current++;
		readerRef.current?.abort();
		setLoading(false);
		setSource(null);
		setCropped(null);
		setError(null);
		setIsCropOpen(false);
		onClose?.();
	};
	const upload = ([file]: File[]) => {
		if (!file) return;
		const id = ++generation.current;
		setLoading(true);
		setError(null);
		setCropped(null);
		setSource(null);
		if (cropper) setIsCropOpen(true);
		const fail = (message = t('image_loader.error')) => {
			if (id === generation.current) {
				setLoading(false);
				setError(message);
			}
		};
		readerRef.current?.abort();
		const reader = new FileReader();
		readerRef.current = reader;
		reader.onerror = () => fail();
		reader.onload = () => {
			if (id !== generation.current) return;
			if (typeof reader.result !== 'string') return fail();
			const result = reader.result;
			const image = new window.Image();
			image.onerror = () => fail();
			image.onload = () => {
				if (id !== generation.current) return;
				if (
					minResolution &&
					(image.width < minResolution.width || image.height < minResolution.height)
				)
					return fail(
						t('image_loader.min_resolution', {
							resolution: `${minResolution.width}x${minResolution.height}`,
						}),
					);
				if (
					maxResolution &&
					(image.width > maxResolution.width || image.height > maxResolution.height)
				)
					return fail(
						t('image_loader.max_resolution', {
							resolution: `${maxResolution.width}x${maxResolution.height}`,
						}),
					);
				setLoading(false);
				setDeleted(false);
				if (cropper) {
					setCropped(null);
					setSource(result);
				} else {
					const legacy = result.replace('data:image/png;base64,', '');
					setConfirmed(result);
					setValue?.(legacy);
				}
			};
			image.src = result;
		};
		reader.readAsDataURL(file);
	};
	return (
		<div className={styles.container}>
			<Flex className={styles['profile-picture-wrapper']} gap="40">
				<Flex className={styles['profile-picture-block']} gap="8" direction="column">
					{(loading || isLoading) && (
						<Loader
							hasText={false}
							style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
						/>
					)}
					{confirmed && !deleted ? (
						<Image
							unoptimized
							width={100}
							height={100}
							src={confirmed}
							alt={t('image_loader.image')}
							className={styles.img}
						/>
					) : (
						<AvatarWithoutPhoto />
					)}
					{confirmed && !deleted && (
						<Button
							type="button"
							fullWidth
							variant="destructive-tertiary"
							className={styles['delete-avatar-btn']}
							onClick={() => {
								generation.current++;
								readerRef.current?.abort();
								setLoading(false);
								setSource(null);
								setError(null);
								setValue?.(null);
								setDeleted(true);
								setConfirmed(null);
								setCropped(null);
								setIsCropOpen(false);
							}}
						>
							{t('image_loader.delete')}
						</Button>
					)}
				</Flex>
				<div ref={uploaderRef} className={styles['file-loader']}>
					<FileLoader
						accept={Accept.IMAGE}
						extensionsText={Extension.IMAGE}
						fileTypeText={t('image_loader.image')}
						maxFileMBSize={maxMBSize}
						onChange={upload}
						isDragDropEnabled={!isPopover}
					/>
				</div>
			</Flex>
			{error && <span role="alert">{error}</span>}
			<Modal
				isOpen={isOpenProp || isCropOpen}
				title={t('image_loader.crop_title')}
				onClose={close}
				buttonPrimaryText={t('image_loader.save')}
				buttonOutlineClick={() => uploaderRef.current?.querySelector('input')?.click()}
				buttonOutlineText={t('image_loader.change')}
				buttonPrimaryDisabled={!cropped || loading || !!isLoading || !!error}
				buttonPrimaryClick={() => {
					if (!cropped || loading || isLoading || error) return;
					setConfirmed(`data:image/png;base64,${cropped}`);
					setDeleted(false);
					setValue?.(cropped);
					close();
				}}
			>
				<Flex direction="column" gap="8">
					{cropper && (
						<Flex direction="column" className={styles['cropper-info']}>
							<Text variant="body3-accent">{cropper.title}</Text>
							<Text variant="body3-accent">{cropper.description}</Text>
						</Flex>
					)}
					<Flex gap="16" justify="center">
						{displayedSource && cropper && (
							<div className="image-loader-cropper">
								<Cropper
									className={styles.cropper}
									ref={cropRef}
									src={displayedSource}
									viewMode={2}
									aspectRatio={cropper.aspectRatio}
									crop={() => {
										if (cropGeneration !== generation.current) return;
										try {
											const result = cropRef.current?.cropper
												.getCroppedCanvas()
												?.toDataURL('image/png');
											if (!result || !/^data:image\/png;base64,.+/.test(result))
												throw new Error('Invalid crop');
											setCropped(result.slice('data:image/png;base64,'.length));
											setError(null);
										} catch {
											setCropped(null);
											setError(t('image_loader.error'));
										}
									}}
								/>
							</div>
						)}
						{cropped && (
							<Flex direction="column" align="end">
								<Image
									unoptimized
									width={100}
									height={100}
									className={classNames(styles['avatar-preview'], styles['large-preview'])}
									src={`data:image/png;base64,${cropped}`}
									alt={t('image_loader.preview_large')}
								/>
								<Image
									unoptimized
									width={100}
									height={100}
									className={classNames(styles['avatar-preview'], styles['small-preview'])}
									src={`data:image/png;base64,${cropped}`}
									alt={t('image_loader.preview_small')}
								/>
							</Flex>
						)}
					</Flex>
				</Flex>
			</Modal>
		</div>
	);
};
