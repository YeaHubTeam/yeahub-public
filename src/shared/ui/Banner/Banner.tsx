'use client';

import Image, { type StaticImageData } from 'next/image';

import classNames from 'classnames';

import { useScreenSize } from '@/shared/libs';
import { Flex } from '@/shared/ui/Flex';
import { Text } from '@/shared/ui/Text';

import { Button } from '../Button';
import { TextVariant } from '../Text/types';
import styles from './Banner.module.css';
import { bannerTestIds } from './constants';

interface BannerProps {
	img: string | StaticImageData;
	title?: string;
	titleVariant?: TextVariant;
	description?: string;
	color?: 'white' | 'violet';
	alt?: string;
	className?: string;
	innerWrapClassName?: string;
	buttonLabel?: string;
	buttonClassName?: string;
	onButtonClick?: () => void;
	imageVariant?: 'default' | 'platform';
}

export const Banner = ({
	img,
	title,
	titleVariant,
	description,
	color = 'white',
	alt = '',
	className,
	innerWrapClassName,
	buttonLabel,
	buttonClassName,
	onButtonClick,
	imageVariant = 'default',
}: BannerProps) => {
	const { isLargeScreen, isLaptop } = useScreenSize();
	const textColor = color === 'white' ? 'black-900' : 'white-900';
	const wrapperClassName = classNames(
		styles.wrapper,
		color === 'white' ? styles.white : styles.violet,
		className,
	);

	const imgClassName = classNames(className === 'alarm' && styles['alarm-img']);

	const textVariant = titleVariant || (isLargeScreen || isLaptop ? 'body6' : 'body5-accent');

	return (
		<Flex className={wrapperClassName} align="center" gap="10" dataTestId={bannerTestIds.wrapper}>
			<Flex
				gap="20"
				align="center"
				className={innerWrapClassName}
				dataTestId={bannerTestIds.innerWrapper}
			>
				<Image
					src={img}
					{...(typeof img === 'string'
						? {
								width: 96,
								height: 96,
								unoptimized: true,
								...(className === 'alarm' ? {} : { style: { height: 'auto' } }),
							}
						: {})}
					className={classNames(styles.img, imgClassName, {
						[styles['platform-img']]: imageVariant === 'platform',
					})}
					alt={alt}
					data-testid={bannerTestIds.image}
				/>
				{title && (
					<Text variant={textVariant} color={textColor} dataTestId={bannerTestIds.title}>
						{title}
					</Text>
				)}
				{description && (
					<Text variant="body3-accent" color={textColor} dataTestId={bannerTestIds.description}>
						{description}
					</Text>
				)}
			</Flex>
			{buttonLabel && (
				<Button
					dataTestId={bannerTestIds.button}
					size="large"
					className={buttonClassName}
					onClick={onButtonClick}
				>
					{buttonLabel}
				</Button>
			)}
		</Flex>
	);
};
