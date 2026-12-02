import Image from 'next/image';

import classNames from 'classnames';

import { LogoText, logoDark, logoLight } from '@/shared/assets';

import styles from './AppLogo.module.css';

interface AppLogoContentProps {
	alt: string;
	logoType?: 'light' | 'dark';
	navigationFooter?: boolean;
	fill?: 'white' | 'black';
	isOpen?: boolean;
}

/** Visual content shared by the server-rendered logo and its isolated stories. */
export const AppLogoContent = ({
	alt,
	logoType = 'dark',
	navigationFooter = false,
	fill,
	isOpen = false,
}: AppLogoContentProps) => (
	<>
		{!navigationFooter && (
			<Image
				className={styles.logo}
				data-testid="AppLogo_Img"
				src={logoType === 'dark' ? logoDark : logoLight}
				alt={alt}
				width={33}
				height={33}
				unoptimized
				priority
			/>
		)}
		{(!isOpen || navigationFooter) && (
			<LogoText
				data-logo-text
				className={classNames(
					styles['logo-text'],
					{ [styles['logo-text-header']]: !navigationFooter },
					fill && styles[fill],
				)}
			/>
		)}
	</>
);
