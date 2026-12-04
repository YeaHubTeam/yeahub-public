'use client';

import { useTranslations } from 'next-intl';

import { Translation, i18Namespace } from '@/shared/config';

import styles from './ToggleShowAllButton.module.css';

interface ToggleShowAllButtonProps {
	isToggled: boolean;
	onToggle: () => void;
	icon?: React.ReactNode;
}

export const ToggleShowAllButton = ({ isToggled, onToggle, icon }: ToggleShowAllButtonProps) => {
	const tCommon = useTranslations(i18Namespace.translation);

	return (
		<button type="button" onClick={onToggle} className={styles.button} aria-expanded={isToggled}>
			{icon}
			{!isToggled ? tCommon(Translation.SHOW_ALL) : tCommon(Translation.HIDE)}
		</button>
	);
};
