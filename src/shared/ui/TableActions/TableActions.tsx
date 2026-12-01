'use client';

import { ReactNode } from 'react';

import Link from 'next/link';

import { CopyButton } from '@/shared/ui/CopyButton';
import { Flex } from '@/shared/ui/Flex';
import { Icon } from '@/shared/ui/Icon';
import { IconButton } from '@/shared/ui/IconButton';
import { Popover } from '@/shared/ui/Popover';
import { Tooltip } from '@/shared/ui/Tooltip';
import type { TooltipColor } from '@/shared/ui/Tooltip';

export interface TableAction {
	kind: 'detail' | 'edit' | 'delete' | 'copy';
	label: string;
	href?: string;
	onClick?: () => void;
	disabled?: boolean;
	icon?: ReactNode;
	tooltip?: { color: TooltipColor; text: string };
}
export interface TableActionsProps {
	actions: TableAction[];
	copyText: string | number;
	moreLabel: string;
}
export const TableActions = ({ actions, copyText, moreLabel }: TableActionsProps) => {
	const copy = actions.find((action) => action.kind === 'copy');
	const menu = actions.filter((action) => action.kind !== 'copy');
	const icon = (action: TableAction) =>
		action.icon ?? (
			<Icon
				icon={action.kind === 'detail' ? 'eye' : action.kind === 'edit' ? 'pen' : 'trash'}
				size={20}
			/>
		);
	const renderSingle = (action: TableAction) => {
		const control =
			action.href && !action.disabled ? (
				<Link href={action.href} aria-label={action.label}>
					{icon(action)}
				</Link>
			) : (
				<IconButton
					type="button"
					variant="tertiary"
					aria-label={action.label}
					disabled={action.disabled}
					onClick={action.onClick}
					icon={icon(action)}
				/>
			);
		return action.tooltip ? (
			<Tooltip title={action.tooltip.text} color={action.tooltip.color}>
				<span tabIndex={action.disabled ? 0 : undefined}>{control}</span>
			</Tooltip>
		) : (
			control
		);
	};
	return (
		<Flex gap="4">
			{menu.length === 1 ? (
				renderSingle(menu[0])
			) : menu.length > 1 ? (
				<Popover
					ariaLabel={moreLabel}
					menuItems={menu.map((action) => ({
						title: action.label,
						icon: icon(action),
						link: action.href,
						onClick: action.onClick,
						disabled: action.disabled,
						tooltip: action.tooltip,
					}))}
				>
					{({ onToggle }) => (
						<IconButton
							type="button"
							variant="tertiary"
							aria-label={moreLabel}
							onClick={onToggle}
							icon={<Icon icon="dotsThreeVertical" size={20} />}
						/>
					)}
				</Popover>
			) : null}
			{copy && <CopyButton text={copyText} aria-label={copy.label} disabled={copy.disabled} />}
		</Flex>
	);
};
