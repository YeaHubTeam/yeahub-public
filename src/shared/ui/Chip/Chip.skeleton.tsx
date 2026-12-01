'use client';

import React, { forwardRef } from 'react';

import classNames from 'classnames';

import { IconSkeleton } from '@/shared/ui/Icon';
import { TextSkeleton } from '@/shared/ui/Text';

import styles from './Chip.module.css';
import { chipTestIDs } from './constants';
import { ChipProps } from './types';

export const ChipSkeleton = forwardRef<HTMLDivElement, ChipProps>(
	(
		{
			variant = 'small',
			theme = 'primary',
			label,
			className,
			disabled,
			active,
			activeInverse,
			prefix,
			onClick,
			onDelete,
			withText,
			dataTestId = chipTestIDs.skeleton,
			...props
		},
		ref,
	): React.JSX.Element => {
		const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
			if (event.key === 'Enter' || event.key === ' ') {
				event.preventDefault();
				onClick?.();
			}
		};

		return (
			<div
				data-testid={dataTestId}
				{...props}
				className={classNames(
					styles['chip-wrapper'],
					styles[variant],
					{
						[styles['chip-primary']]: theme === 'primary',
						[styles['chip-outlined']]: theme === 'outlined',
						[styles['chip-clickable']]: onClick,
						[styles['chip-disabled']]: disabled,
						[styles['chip-active']]: active,
						[styles['chip-active-inverse']]: activeInverse,
					},
					className,
				)}
				aria-hidden={disabled}
				aria-disabled={disabled}
				onClick={!disabled ? onClick : undefined}
				onKeyDown={!disabled ? handleKeyDown : undefined}
				role="button"
				tabIndex={0}
				ref={ref}
			>
				{prefix && (
					<div className={classNames(styles['chip-prefix'], { [styles.gap]: label })}>{prefix}</div>
				)}
				{label && (
					<TextSkeleton
						width={withText ? withText : '100%'}
						variant="body3-accent"
						color="black-800"
						className={styles['chip-label']}
					/>
				)}{' '}
				{onDelete && (
					<button
						type="button"
						className={styles['chip-delete-button']}
						onClick={onDelete}
						disabled={disabled}
					>
						<IconSkeleton
							className={styles['chip-delete-icon']}
							icon="closeCircle"
							size={20}
							color={disabled ? 'black-100' : 'red-600'}
						/>
					</button>
				)}
			</div>
		);
	},
);

ChipSkeleton.displayName = 'ChipSkeleton';
