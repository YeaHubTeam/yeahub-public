import React from 'react';

import classNames from 'classnames';
import { getLocale, getTranslations } from 'next-intl/server';

import { Header, i18Namespace } from '@/shared/config';
import { Link } from '@/shared/config/navigation';

import styles from './AppLogo.module.css';
import { AppLogoContent } from './AppLogoContent';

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

	const content = (
		<AppLogoContent
			alt={t(Header.LOGO_ALT, { default: 'Yeahub logo' })}
			logoType={logoType}
			navigationFooter={navigationFooter}
			fill={fill}
			isOpen={isOpen}
		/>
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
