import classnames from 'classnames';

import { Skeleton } from '@/shared/ui/Skeleton';

import { ButtonProps } from './';
import styles from './IconButton.module.css';

export const IconButtonSkeleton = ({
	dataTestId,
	variant = 'primary',
	size = 'medium',
	form = 'square',
	destructive = false,
	className,
	style,
	...otherProps
}: Omit<ButtonProps, 'icon'>) => {
	return (
		<Skeleton
			dataTestId={dataTestId}
			className={classnames(
				styles['icon-button'],
				styles[`icon-button-${form}`],
				styles[`icon-button-${size}`],
				destructive ? styles[`icon-button-destructive`] : styles[`icon-button-${variant}`],
				className,
			)}
			{...otherProps}
			style={{ ...style, border: 'none' }}
		/>
	);
};
