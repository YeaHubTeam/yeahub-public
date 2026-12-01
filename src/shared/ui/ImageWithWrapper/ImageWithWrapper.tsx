import classNames from 'classnames';

import EmptyStub from '@/shared/assets/icons/emptyStub.svg';

import { ImageWithErrorHandling } from './ImageWithErrorHandling';
import styles from './ImageWithWrapper.module.css';

export interface ImageWithWrapperProps {
	className?: string;
	src?: string | null;
	alt?: string;
	variant?: 'default' | 'compact';
}

export const ImageWithWrapper = ({
	className,
	src,
	alt = '',
	variant = 'default',
}: ImageWithWrapperProps) => {
	let imageToRender;

	if (!src) {
		imageToRender = <EmptyStub className={styles.svg} data-testid="ImageWithWrapper_Empty" />;
	} else {
		imageToRender = <ImageWithErrorHandling key={src} src={src} alt={alt} />;
	}

	return (
		<div
			className={classNames(styles.wrapper, { [styles.compact]: variant === 'compact' }, className)}
		>
			{imageToRender}
		</div>
	);
};
