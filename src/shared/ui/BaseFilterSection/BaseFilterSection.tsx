'use client';

import { Fragment, Key, ReactNode, isValidElement } from 'react';

import Image from 'next/image';

import classNames from 'classnames';

import { Flex } from '@/shared/ui/Flex';
import { Text } from '@/shared/ui/Text';

import { Chip } from '../Chip';
import { Icon, IconName } from '../Icon';
import { StatusChip, StatusChipVariant } from '../StatusChip';
import { Tooltip } from '../Tooltip';
import styles from './BaseFilterSection.module.css';

export type BaseFilterItem<T> = {
	id: T;
	title: string;
	imageSrc?: string | null;
	active?: boolean;
	disabled?: boolean;
	tooltip?: string;
	iconName?: IconName;
};
export type BaseFilterSectionRenderItemArgs<T> = {
	item: BaseFilterItem<T>;
	onClick?: () => void;
	disabled: boolean;
	active: boolean;
};
export interface BaseFilterSectionProps<T> {
	title: string;
	data: BaseFilterItem<T>[];
	onClick?: (id: T) => void;
	disabled?: boolean;
	variant?: 'accent' | 'base';
	colorVariant?: StatusChipVariant;
	renderItem?: (args: BaseFilterSectionRenderItemArgs<T>) => ReactNode;
	isAllActive?: boolean;
	imageSize?: 20 | 36;
	chipClassName?: string;
}
export const BaseFilterSection = <T,>({
	title,
	data,
	onClick,
	disabled = false,
	variant = 'base',
	colorVariant,
	renderItem,
	isAllActive,
	imageSize = 20,
	chipClassName,
}: BaseFilterSectionProps<T>) => (
	<Flex direction="column" gap="8" style={{ maxWidth: 'max-content' }}>
		<Text variant="body2" color="black-700">
			{title}
		</Text>
		<Flex className={styles.list} wrap="wrap" gap="8">
			{data?.map((item) => {
				const blocked = disabled || !!item.disabled;
				const active = !!((!blocked && item.active) || isAllActive);
				const click = onClick
					? () => {
							if (!blocked) onClick(item.id);
						}
					: undefined;
				const prefix = item.iconName ? (
					<Icon icon={item.iconName} size={imageSize} color="black-700" />
				) : item.imageSrc ? (
					<Image
						width={imageSize}
						height={imageSize}
						style={{ width: imageSize, height: imageSize }}
						src={item.imageSrc}
						alt={item.title}
						loading="lazy"
					/>
				) : undefined;
				const content = renderItem ? (
					renderItem({ item, onClick: click, disabled: blocked, active })
				) : variant === 'accent' ? (
					<StatusChip
						size="medium"
						status={{ variant: colorVariant || 'purple', text: item.title }}
						onClick={click}
						isActive={active}
						disabled={blocked}
					/>
				) : (
					<Chip
						className={classNames(styles.chip, chipClassName)}
						label={item.title}
						theme="primary"
						prefix={prefix}
						onClick={click}
						nonInteractive={blocked || !onClick}
						active={active}
						disabled={blocked}
						aria-pressed={onClick && !blocked ? active : undefined}
					/>
				);
				return (
					<Tooltip title={item.tooltip} key={item.id as Key}>
						{blocked && item.tooltip ? (
							<span tabIndex={0} aria-label={`${item.title}: ${item.tooltip}`}>
								<span inert>{content}</span>
							</span>
						) : isValidElement(content) && content.type !== Fragment ? (
							content
						) : (
							<span>{content}</span>
						)}
					</Tooltip>
				);
			})}
		</Flex>
	</Flex>
);
