import { ComponentPropsWithoutRef, forwardRef } from 'react';

import classNames from 'classnames';

import { statusChipTestIds, statusChipVariants } from '@/shared/ui/StatusChip/constants';
import { Text } from '@/shared/ui/Text';
import { TextVariant } from '@/shared/ui/Text/types';

import styles from './StatusChip.module.css';

export type StatusChipVariant = 'green' | 'yellow' | 'red' | 'purple';
export type StatusChipSize = 'small' | 'medium' | 'large' | 'medium-rounded';
export interface StatusChipItem {
	text: string;
	variant: StatusChipVariant;
}
export interface StatusChipProps
	extends Omit<ComponentPropsWithoutRef<'button'>, 'onClick' | 'size'> {
	status: StatusChipItem;
	size?: StatusChipSize;
	onClick?: () => void;
	isActive?: boolean;
}
export const StatusChip = forwardRef<HTMLElement, StatusChipProps>(
	({ status, size = 'small', onClick, isActive, disabled = false, className, ...props }, ref) => {
		const { variant, text } = status;
		const textSize: Record<StatusChipSize, TextVariant> = {
			large: 'body3-strong',
			medium: 'body2-accent',
			small: 'body1-accent',
			'medium-rounded': 'body1-accent',
		};
		const classes = classNames(
			styles.wrapper,
			styles[`variant-${variant}`],
			styles[`size-${size}`],
			{ [styles.clickable]: !!onClick && !disabled, [styles.active]: isActive },
			className,
		);
		const content = (
			<Text
				className={styles.text}
				dataTestId={statusChipTestIds.statusChipText}
				variant={textSize[size]}
				color={statusChipVariants[variant]}
			>
				{text}
			</Text>
		);
		return onClick ? (
			<button
				{...props}
				type="button"
				disabled={disabled}
				aria-pressed={!!isActive}
				onClick={onClick}
				ref={ref as React.Ref<HTMLButtonElement>}
				data-testid={statusChipTestIds.statusChip}
				className={classes}
			>
				{content}
			</button>
		) : (
			<div
				{...(props as React.HTMLAttributes<HTMLDivElement>)}
				ref={ref as React.Ref<HTMLDivElement>}
				data-testid={statusChipTestIds.statusChip}
				className={classes}
			>
				{content}
			</div>
		);
	},
);
StatusChip.displayName = 'StatusChip';
