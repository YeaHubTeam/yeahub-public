import React, { useMemo, useState } from 'react';

import classNames from 'classnames';

import { useOutsideClick } from '@/shared/libs/dom/useOutsideClick';
import { Icon } from '@/shared/ui/Icon';

import { DropdownSize } from '../DropdownTypes';
import { OptionProps } from '../Option/Option';
import { Select } from '../Select/Select';
import styles from './Dropdown.module.css';

export interface DropdownProps
	extends Omit<React.HTMLProps<HTMLDivElement>, 'prefix' | 'size' | 'onSelect' | 'value'> {
	prefix?: React.ReactNode;
	suffix?: React.ReactNode;
	size?: DropdownSize;
	children: React.ReactNode;
	className?: string;
	onSelect?: (value: string | number) => void;
	multiple?: boolean;
	value?: string;
	isInput?: boolean;
	inputValue?: string;
	onChangeValue?: (value: string) => void;
	onChangeFilterValue?: () => void;
	filterOptions?: boolean;
}

export const Dropdown = ({
	label = '',
	disabled = false,
	prefix,
	suffix,
	size = 'L',
	className,
	style,
	children,
	onSelect,
	width,
	multiple = false,
	value = '',
	isInput = false,
	inputValue,
	onChangeValue,
	onChangeFilterValue,
	filterOptions = true,
	...otherProps
}: DropdownProps) => {
	const [isOpen, setIsOpen] = useState(false);

	const dropdownRef = useOutsideClick<HTMLDivElement>(() => setIsOpen(false));

	const onSelectClick = () => {
		if (!disabled) setIsOpen((prev) => !prev);
	};

	const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		if (!isOpen) return;
		if (event.key === 'Escape') {
			event.preventDefault();
			event.stopPropagation();
			setIsOpen(false);
			dropdownRef.current?.querySelector<HTMLElement>('[data-testid="dropdown-select"]')?.focus();
			return;
		}
		if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
		const options = Array.from(
			dropdownRef.current?.querySelectorAll<HTMLElement>(
				'[role="option"][aria-disabled="false"]',
			) ?? [],
		);
		if (!options.length) return;
		event.preventDefault();
		const current = options.indexOf(document.activeElement as HTMLElement);
		const delta = event.key === 'ArrowDown' ? 1 : -1;
		const next =
			current === -1
				? delta === 1
					? 0
					: options.length - 1
				: (current + delta + options.length) % options.length;
		options[next].focus();
	};

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (!isInput) return;
		onChangeValue?.(e.target.value);
	};

	const handleInputClick = (e: React.MouseEvent) => {
		e.stopPropagation();
		if (!isOpen && !disabled) {
			setIsOpen(true);
		}
	};

	const handleInputClear = (e: React.MouseEvent) => {
		e.stopPropagation();
		if (disabled || !onChangeValue) return;

		onChangeValue('');
		if (onChangeFilterValue) onChangeFilterValue();
	};

	const filteredChildren = useMemo(() => {
		if (!filterOptions || !isInput || !inputValue) {
			return children;
		}

		return React.Children.map(children, (child) => {
			if (!React.isValidElement(child)) return child;

			const childProps = child.props as OptionProps;

			const isSpecialOption = childProps.value === '' || childProps.value === 'not-found';
			const matchesSearch =
				isSpecialOption || childProps.label.toLowerCase().includes(inputValue.toLowerCase());

			return matchesSearch ? child : null;
		})?.filter(Boolean);
	}, [children, inputValue, isInput, filterOptions]);

	return (
		<div
			{...otherProps}
			className={classNames(styles.dropdown, className)}
			style={{ ...style, ...(width !== undefined ? { width } : {}) }}
			ref={dropdownRef}
			onKeyDown={handleKeyDown}
			data-testid="dropdown"
		>
			<Select
				width={width}
				size={size}
				prefix={prefix || <Icon icon="magnifer" className={styles.suffix} />}
				suffix={
					<>
						{isInput && (
							<Icon
								icon="closeCircle"
								size={20}
								color="red-600"
								onClick={handleInputClear}
								className={styles['clear-button']}
								style={{ display: !inputValue ? 'none' : undefined }}
							/>
						)}
						{suffix || (
							<Icon
								icon="arrowSelect"
								className={classNames(styles.suffix, { [styles.active]: isOpen })}
							/>
						)}
					</>
				}
				disabled={disabled}
				onClick={onSelectClick}
				isOpen={isOpen}
				label={label}
				value={value}
				isInput={isInput}
				inputValue={inputValue}
				onInputChange={handleInputChange}
				onInputClick={handleInputClick}
			/>
			{isOpen && (
				<div
					role="listbox"
					className={classNames(styles.list, styles[`list-${size.toLowerCase()}`])}
				>
					{React.Children.map(filteredChildren, (child) =>
						React.cloneElement(child as React.ReactElement<OptionProps>, {
							onClick: () => {
								if (onSelect && 'value' in (child as React.ReactElement<OptionProps>).props) {
									onSelect((child as React.ReactElement<OptionProps>).props.value);
								}
								if (!multiple) setIsOpen(false);
							},
						}),
					)}
				</div>
			)}
		</div>
	);
};

Dropdown.displayName = 'Dropdown';
