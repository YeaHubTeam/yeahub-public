import type { KeyboardEvent } from 'react';

import classNames from 'classnames';

import { Checkbox } from '@/shared/ui/Checkbox';

import styles from './Option.module.css';

export interface OptionProps {
	value: string | number;
	label: string;
	onClick?: () => void;
	disabled?: boolean;
	className?: string;
	isSelected?: boolean;
	multiple?: boolean;
	onChange?: () => void;
}

export const Option = ({
	label,
	onClick,
	disabled = false,
	className,
	isSelected = false,
	multiple = false,
	onChange,
}: OptionProps) => {
	const activate = multiple ? (onChange ?? onClick) : onClick;
	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		if (!event.repeat) activate?.();
	};
	return (
		<div
			className={classNames(styles['dropdown-option'], className, {
				[styles.disabled]: disabled,
				[styles.selected]: isSelected,
			})}
			role="option"
			aria-selected={isSelected}
			aria-disabled={disabled}
			onClick={!disabled ? activate : undefined}
			onKeyDown={!disabled ? handleKeyDown : undefined}
			tabIndex={disabled ? -1 : 0}
		>
			{multiple && (
				<span
					onClick={(event) => event.stopPropagation()}
					onKeyDown={(event) => event.stopPropagation()}
				>
					<Checkbox
						aria-label={label}
						tabIndex={-1}
						checked={isSelected}
						disabled={disabled}
						onChange={() => {
							if (!disabled) activate?.();
						}}
					/>
				</span>
			)}
			{label}
		</div>
	);
};
