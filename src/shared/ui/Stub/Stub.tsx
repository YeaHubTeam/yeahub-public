'use client';

import React from 'react';

import Image, { StaticImageData } from 'next/image';
import { usePathname, useRouter } from 'next/navigation';

import classNames from 'classnames';
import { useTranslations } from 'next-intl';

import AccessDeniedImg from '@/shared/assets/images/accessDenied.png';
import EmptyImg from '@/shared/assets/images/empty.png';
import LoadError from '@/shared/assets/images/loadError.png';
import FilterEmptyImg from '@/shared/assets/images/notFound.avif';
import SearchImg from '@/shared/assets/images/searchPage.png';
import { Translation, i18Namespace } from '@/shared/config';
import { useScreenSize } from '@/shared/libs';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Flex } from '@/shared/ui/Flex';
import { Text } from '@/shared/ui/Text';

import styles from './Stub.module.css';
import { stubTestIds } from './constants';
import type { StubType } from './types';

type StubProps = {
	type: StubType;
	title?: string;
	subtitle?: string;
	buttonText?: string;
	className?: string;
	appearance?: 'default' | 'detailed';
	onClick?: React.MouseEventHandler<HTMLButtonElement>;
};

export const Stub = ({
	type,
	title,
	subtitle,
	buttonText,
	className,
	appearance = 'default',
	onClick,
}: StubProps) => {
	const router = useRouter();
	const pathname = usePathname();
	const t = useTranslations(i18Namespace.translation);

	const { isMobile } = useScreenSize();

	const titleVariant = isMobile ? 'body3-strong' : 'body4';

	const titleByType: Record<StubType, string> = {
		error: t(Translation.STUB_ERROR_TITLE),
		empty: '',
		'access-denied': t(Translation.ACCESS_DENIED_TITLE),
		'filter-empty': t(Translation.STUB_FILTER_TITLE),
		'access-denied-verify': t('stub.access.denied.verify.title'),
		'access-denied-subscription': t('stub.access.denied.subscription.title'),
	};

	const subtitleByType: Record<StubType, string> = {
		error: t(Translation.STUB_ERROR_SUBTITLE),
		empty: '',
		'access-denied': t(Translation.ACCESS_DENIED_DESCRIPTION),
		'filter-empty': t(Translation.STUB_FILTER_SUBTITLE),
		'access-denied-verify': t('stub.access.denied.verify.description'),
		'access-denied-subscription': t('stub.access.denied.subscription.description'),
	};

	const buttonTextByType: Record<StubType, string> = {
		error: t(Translation.STUB_ERROR_SUBMIT),
		empty: '',
		'access-denied': t(Translation.ACCESS_DENIED_BUTTON),
		'filter-empty': t(Translation.RESET_FILTERS),
		'access-denied-verify': t('stub.access.denied.verify.button'),
		'access-denied-subscription': t('stub.access.denied.subscription.button'),
	};

	const imgByType: Record<StubType, StaticImageData> = {
		empty: SearchImg,
		error: LoadError,
		'access-denied': AccessDeniedImg,
		'filter-empty': FilterEmptyImg,
		'access-denied-verify': AccessDeniedImg,
		'access-denied-subscription': AccessDeniedImg,
	};

	const resolvedTitle =
		title ??
		(appearance === 'detailed' && type === 'empty' ? t('stub.empty.title') : titleByType[type]);
	const resolvedSubtitle =
		subtitle ??
		(appearance === 'detailed' && type === 'empty'
			? t('stub.empty.subtitle')
			: subtitleByType[type]);
	const resolvedButtonText = buttonText ?? buttonTextByType[type];
	const resolvedButtonType = type === 'filter-empty' ? 'outline' : 'primary';

	const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
		if (onClick) {
			onClick(event);
			return;
		}

		if (type === 'empty') {
			router.back();
			return;
		}

		if (type === 'filter-empty') {
			if (pathname) {
				router.replace(pathname, { scroll: false });
			}
			return;
		}

		return;
	};

	return (
		<Card withOutsideShadow className={classNames(styles.wrapper, className)}>
			<Flex gap="20" justify="between" align="center" direction="column">
				<Image
					src={
						appearance === 'detailed' && type === 'empty'
							? EmptyImg
							: appearance === 'detailed' && type === 'filter-empty'
								? SearchImg
								: imgByType[type]
					}
					alt=""
					loading="lazy"
					className={styles.img}
					height={186}
				/>

				{(resolvedTitle || resolvedSubtitle) && (
					<Flex gap="6" align="center" direction="column" dataTestId={stubTestIds.container}>
						{Boolean(resolvedTitle) && (
							<Text variant={titleVariant} dataTestId={stubTestIds.title}>
								{resolvedTitle}
							</Text>
						)}
						{Boolean(resolvedSubtitle) && (
							<Text variant="body3" dataTestId={stubTestIds.subtitle}>
								{resolvedSubtitle}
							</Text>
						)}
					</Flex>
				)}

				{Boolean(resolvedButtonText) && (
					<Button
						dataTestId={stubTestIds.button}
						size="large"
						variant={resolvedButtonType}
						onClick={handleClick}
						disabled={
							(type === 'access-denied-verify' || type === 'access-denied-subscription') && !onClick
						}
						className={styles.button}
					>
						{resolvedButtonText}
					</Button>
				)}
			</Flex>
		</Card>
	);
};
