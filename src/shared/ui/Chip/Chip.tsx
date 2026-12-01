'use client';

import React, { forwardRef } from 'react';

import classNames from 'classnames';

import { Icon } from '@/shared/ui/Icon';
import { Text } from '@/shared/ui/Text';

import styles from './Chip.module.css';
import { chipTestIDs } from './constants';
import { ChipProps } from './types';

export const Chip = forwardRef<HTMLDivElement, ChipProps>(
	(
		{
			variant = 'small',
			theme = 'primary',
			label,
			labelVariant = 'body3-accent',
			className,
			disabled,
			active,
			activeInverse,
			prefix,
			onClick,
			onDelete,
			disablePointer,
			nonInteractive = false,
			dataTestId = chipTestIDs.chip,
			...props
		},
		ref,
	): React.JSX.Element => {
		const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
			if (
				(event.key === 'Delete' || event.key === 'Backspace') &&
				onDelete &&
				event.target === event.currentTarget
			) {
				event.preventDefault();
				event.stopPropagation();
				if (!event.repeat) onDelete();
				return;
			}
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
						[styles['chip-clickable']]: onClick && !nonInteractive,
						[styles['chip-disabled']]: disabled,
						[styles['chip-active']]: active,
						[styles['chip-active-inverse']]: activeInverse,
						[styles['chip-no-pointer']]: disablePointer,
					},
					className,
				)}
				aria-hidden={disabled && !nonInteractive}
				aria-disabled={disabled}
				onClick={!disabled && !nonInteractive ? onClick : undefined}
				onKeyDown={!disabled && !nonInteractive ? handleKeyDown : undefined}
				role={nonInteractive ? undefined : 'button'}
				tabIndex={nonInteractive ? undefined : 0}
				ref={ref}
			>
				{prefix && (
					<div
						data-testid={chipTestIDs.prefix}
						className={classNames(styles['chip-prefix'], { [styles.gap]: label })}
					>
						{prefix}
					</div>
				)}
				{label && (
					<Text
						dataTestId={chipTestIDs.labelText}
						variant={labelVariant}
						color="black-800"
						className={styles['chip-label']}
					>
						{label}
					</Text>
				)}{' '}
				{onDelete && (
					<Icon
						className={styles['chip-delete-icon']}
						dataTestId={chipTestIDs.icon}
						aria-label="delete"
						aria-hidden={nonInteractive || undefined}
						icon="closeCircle"
						size={20}
						color={disabled ? 'black-100' : 'red-600'}
						onClick={nonInteractive ? undefined : onDelete}
					/>
				)}
			</div>
		);
	},
);

Chip.displayName = 'Chip';
