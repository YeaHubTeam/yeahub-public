'use client';

import { ReactNode, useId, useLayoutEffect, useRef, useState } from 'react';

import Link from 'next/link';

import classNames from 'classnames';
import { useTranslations } from 'next-intl';

import Arrow from '@/shared/assets/icons/arrowShortDown.svg';
import { i18Namespace } from '@/shared/config';
import { Icon } from '@/shared/ui/Icon/Icon';
import { Text } from '@/shared/ui/Text';

import { Flex } from '../Flex';
import styles from './ExpandableCard.module.css';

type CardSize = 'small' | 'medium';

export interface ExpandableCardProps {
	children?: ReactNode;
	expandable?: boolean;
	className?: string;
	classNameContent?: string;
	title?: string;
	actionRoute?: string;
	actionTitle?: string;
	actionDisabled?: boolean;
	withShadow?: boolean;
	withHover?: boolean;
	withOutsideShadow?: boolean;
	withBorder?: boolean;
	isActionPositionBottom?: boolean;
	isTitleCenter?: boolean;
	dataTestId?: string;
	size?: CardSize;
	headerAction?: ReactNode;
	titleComponent?: ReactNode;
}

interface ExpandIconProps {
	isExpand: boolean;
	gradientId: string;
}

const ExpandIcon = ({ isExpand, gradientId }: ExpandIconProps) => {
	return (
		<svg
			className={classNames(styles['card-expand-svg'], {
				[styles['card-expand-svg-visibility']]: isExpand,
			})}
			width="100%"
			height="90"
			viewBox="0 0 740 90"
			preserveAspectRatio="xMidYMid slice"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M0 0H740V66C740 79.2548 729.255 90 716 90H24C10.7452 90 0 79.2548 0 66V0Z"
				fill={`url(#${gradientId})`}
			/>
			<defs>
				<linearGradient
					id={gradientId}
					x1="370"
					y1="0"
					x2="370"
					y2="90"
					gradientUnits="userSpaceOnUse"
				>
					<stop stopColor="white" stopOpacity="0" />
					<stop offset="0.456" stopColor="white" />
				</linearGradient>
			</defs>
		</svg>
	);
};

export const ExpandableCard = ({
	children,
	className = '',
	classNameContent = '',
	withShadow = false,
	withHover = false,
	withOutsideShadow = false,
	withBorder = false,
	expandable = false,
	title = '',
	actionTitle,
	actionRoute = '',
	actionDisabled = false,
	isActionPositionBottom = false,
	isTitleCenter = false,
	dataTestId = 'Card',
	size = 'medium',
	headerAction,
	titleComponent,
}: ExpandableCardProps) => {
	const contentRef = useRef<HTMLDivElement>(null);
	const gradientId = `card-gradient-${useId().replace(/:/g, '')}`;
	const [isExpand, setIsExpand] = useState(false);
	const [contentHeight, setContentHeight] = useState(0);
	const t = useTranslations(i18Namespace.translation);

	useLayoutEffect(() => {
		const content = contentRef.current;
		if (!expandable || !content) return;
		const measure = () => {
			const height = content.getBoundingClientRect().height;
			if (height < 250) setIsExpand(false);
			setContentHeight(height);
		};
		measure();
		const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
		observer?.observe(content);
		window.addEventListener('resize', measure);
		return () => {
			observer?.disconnect();
			window.removeEventListener('resize', measure);
		};
	}, [expandable, children]);

	const expandHandler = () => {
		setIsExpand((prev) => !prev);
	};

	const isHeightForExpand = expandable && contentHeight >= 250;

	return (
		<Flex
			dataTestId={dataTestId}
			gap={!title ? undefined : '16'}
			direction="column"
			className={classNames(styles.card, className, styles[size], {
				[styles['card-expandable']]: isHeightForExpand,
				[styles['card-outside-shadow']]: withOutsideShadow,
				[styles.border]: withBorder,
				[styles['with-hover']]: withHover,
			})}
			style={{
				height: expandable && isExpand ? `${contentHeight + 120}px` : '',
			}}
		>
			{(title || actionRoute || titleComponent) && (
				<div
					className={classNames(styles['card-header'], {
						[styles['card-header-title-center']]: isTitleCenter,
					})}
					data-testid="Card_Header"
				>
					{title && <Text variant="body5-accent">{title}</Text>}
					{titleComponent ? titleComponent : null}
					{actionRoute ? (
						<Link
							href={actionRoute}
							aria-disabled={actionDisabled || undefined}
							tabIndex={actionDisabled ? -1 : undefined}
							onClick={actionDisabled ? (event) => event.preventDefault() : undefined}
							className={classNames(styles.link, {
								[styles['link-bottom']]: isActionPositionBottom,
								[styles['link-disabled']]: actionDisabled,
							})}
						>
							<Text
								variant="body3-strong"
								color={actionDisabled ? 'purple-300' : 'purple-700'}
								dataTestId="Card_Link"
							>
								{actionTitle || t('more')}
							</Text>
							<Icon
								icon="arrowRight"
								size={24}
								color={actionDisabled ? 'purple-300' : 'purple-700'}
								className={styles.icon}
							/>
						</Link>
					) : null}
					{headerAction}
				</div>
			)}

			<div
				className={classNames(styles.content, classNameContent, {
					[styles['content-shadow']]: withShadow,
					[styles['content-bottom']]: isActionPositionBottom,
					[styles['content-height']]: !actionRoute,
				})}
				ref={contentRef}
			>
				{children}
			</div>

			{expandable && isHeightForExpand && (
				<>
					<ExpandIcon isExpand={isExpand} gradientId={gradientId} />
					<button type="button" onClick={expandHandler} className={`${styles.button}`}>
						{!isExpand ? t('expand') : t('collapse')}
						<Arrow className={classNames({ [styles['card-arrow-expanded']]: isExpand })} />
					</button>
				</>
			)}
		</Flex>
	);
};
