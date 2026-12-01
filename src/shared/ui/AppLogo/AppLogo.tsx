import React from 'react';

import Image from 'next/image';

import classNames from 'classnames';
import { getLocale, getTranslations } from 'next-intl/server';

import { LogoText } from '@/shared/assets';
import { logoDark } from '@/shared/assets';
import { logoLight } from '@/shared/assets';
import { Header, i18Namespace } from '@/shared/config';
import { Link } from '@/shared/config/navigation';

import styles from './AppLogo.module.css';

export interface AppLogoProps {
	navigateTo?: string;
	logoType?: 'light' | 'dark';
	navigationFooter?: boolean;
	disabled?: boolean;
	fill?: 'white' | 'black';
	isOpen?: boolean;
}

export const AppLogo = async ({
	navigateTo,
	logoType = 'dark',
	navigationFooter = false,
	disabled = false,
	fill,
	isOpen = false,
}: AppLogoProps) => {
	const locale = await getLocale();
	const t = await getTranslations(i18Namespace.header);

	const targetHref = disabled ? '#' : (navigateTo ?? '/');

	const logoSrc = logoType === 'dark' ? logoDark : logoLight;

	const content = (
		<>
			{!navigationFooter && (
				<Image
					className={styles.logo}
					data-testid="AppLogo_Img"
					src={logoSrc}
					alt={t(Header.LOGO_ALT, { default: 'Yeahub logo' })}
					width={33}
					height={33}
					unoptimized
					priority
				/>
			)}
			{(!isOpen || navigationFooter) && (
				<LogoText
					className={classNames(
						styles['logo-text'],
						{ [styles['logo-text-header']]: !navigationFooter },
						fill && styles[fill],
					)}
				/>
			)}
		</>
	);

	if (disabled) {
		return (
			<div
				data-testid="AppLogo_Link"
				className={classNames(
					styles['home-link'],
					{ [styles.center]: navigationFooter || isOpen },
					styles['pointer-event-none'],
				)}
			>
				{content}
			</div>
		);
	}

	return (
		<Link
			locale={locale}
			aria-label={t(Header.LOGO_ALT, { default: 'Yeahub logo' })}
			data-testid="AppLogo_Link"
			href={targetHref}
			className={classNames(styles['home-link'], { [styles.center]: navigationFooter || isOpen })}
		>
			{content}
		</Link>
	);
};
