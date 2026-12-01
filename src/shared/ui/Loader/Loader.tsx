'use client';

import type { CSSProperties } from 'react';

import classNames from 'classnames';
import { useTranslations } from 'next-intl';

import { Card } from '@/shared/ui/Card';

import styles from './Loader.module.css';

export interface LoaderProps {
	hasText?: boolean;
	style?: CSSProperties;
	className?: string;
}
export const Loader = ({ hasText = true, style, className }: LoaderProps) => {
	const t = useTranslations('translation');
	return (
		<div
			data-testid="Loader_Wrapper"
			role="status"
			className={classNames(styles.wrapper, className)}
			style={style}
		>
			<Card dataTestId="LoaderCard">
				<div className={styles.content}>
					<span className={styles.loader} aria-hidden />
					{hasText && <span className={styles.text}>{t('image_loader.loading')}</span>}
				</div>
			</Card>
		</div>
	);
};
