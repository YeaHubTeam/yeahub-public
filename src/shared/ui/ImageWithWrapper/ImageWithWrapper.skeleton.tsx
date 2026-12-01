import classNames from 'classnames';

import { Skeleton, type SkeletonBlockProps } from '@/shared/ui/Skeleton';

import styles from './ImageWithWrapper.module.css';

export const ImageWithWrapperSkeleton = ({
	className,
	width,
	height,
	borderRadius,
}: Pick<SkeletonBlockProps, 'className' | 'width' | 'height' | 'borderRadius'>) => {
	return (
		<Skeleton
			className={classNames(styles.wrapper, className)}
			width={width}
			height={height}
			borderRadius={borderRadius}
		/>
	);
};
