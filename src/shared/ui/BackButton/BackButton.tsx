'use client';

import { useRouter } from 'next/navigation';

import { useTranslations } from 'next-intl';

import { Translation, i18Namespace } from '@/shared/config';
import { Icon } from '@/shared/ui/Icon';
import { IconButton } from '@/shared/ui/IconButton';

import { Button } from '../Button';
import { ButtonProps } from '../Button/types';
import styles from './BackButton.module.css';

/**
 * Button to return to the previous page
 */

export type BackButtonProps = Pick<ButtonProps, 'size'> & { appearance?: 'link' | 'round' };

export const BackButton = ({ size = 'medium', appearance = 'link' }: BackButtonProps) => {
	const router = useRouter();
	const t = useTranslations(i18Namespace.translation);

	const onBack = () => {
		router.back();
	};
	if (appearance === 'round') {
		return (
			<IconButton
				type="button"
				data-testid="BackButton"
				onClick={onBack}
				aria-label={t(Translation.RETURN)}
				icon={<Icon icon="arrowLeft" size={20} />}
				form="round"
				variant="outline"
			/>
		);
	}

	return (
		<Button
			size={size}
			onClick={onBack}
			preffix={<Icon icon="altArrowLeft" color="purple-700" size={20} />}
			variant="link-purple"
			className={styles['back-button']}
		>
			{t(Translation.RETURN)}
		</Button>
	);
};
