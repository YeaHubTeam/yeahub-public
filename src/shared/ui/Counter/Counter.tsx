'use client';

import { useTranslations } from 'next-intl';

import { Icon } from '@/shared/ui/Icon';

import styles from './Counter.module.css';
import { counterTestIds } from './constants';

export interface CounterProps {
	count: number;
	onChange: (count: number) => void;
	maxCount?: number;
}

export const Counter = ({ count, onChange, maxCount }: CounterProps) => {
	const t = useTranslations('translation');
	const handleIncreaseCount = () => {
		if (!maxCount || count < maxCount) {
			const newValue = count + 1;
			onChange(newValue);
		}
	};

	const handleDecreaseCount = () => {
		const newValue = count === 1 ? 1 : count - 1;
		onChange(newValue);
	};

	return (
		<div data-testid={counterTestIds.counter} className={styles.wrapper}>
			<button
				type="button"
				className={styles.button}
				aria-label={t('counter.decrease')}
				onClick={handleDecreaseCount}
			>
				<Icon
					icon="minus"
					color="purple-700"
					size={20}
					dataTestId={counterTestIds.counterIconMinus}
					aria-hidden
				/>
			</button>
			<div data-testid={counterTestIds.counterValue} className={styles.count}>
				{count}
			</div>
			<button
				type="button"
				className={styles.button}
				aria-label={t('counter.increase')}
				onClick={handleIncreaseCount}
			>
				<Icon
					icon="plus"
					color="purple-700"
					size={20}
					dataTestId={counterTestIds.counterIconPlus}
					aria-hidden
				/>
			</button>
		</div>
	);
};
