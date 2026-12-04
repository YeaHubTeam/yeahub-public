'use client';

import { ChangeEvent, useEffect, useRef, useState } from 'react';

import classNames from 'classnames';

import { Icon } from '@/shared/ui/Icon';
import { Input } from '@/shared/ui/Input';

import styles from './SearchInput.module.css';

interface SearchInputProps {
	onSearch: (query: string) => void;
	placeholder?: string;
	currentValue?: string;
	className?: string;
	searchDelayMs?: number;
	widthVariant?: 'full' | 'compact';
}

export const SearchInput = ({
	onSearch,
	placeholder = 'Найти...',
	currentValue,
	className,
	searchDelayMs = 0,
	widthVariant = 'full',
}: SearchInputProps) => {
	const [query, setQuery] = useState(currentValue || '');
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
	const callback = useRef(onSearch);
	useEffect(() => {
		callback.current = onSearch;
	}, [onSearch]);
	useEffect(
		() => () => {
			if (timer.current) clearTimeout(timer.current);
		},
		[searchDelayMs, currentValue],
	);

	useEffect(() => {
		setQuery(currentValue || '');
	}, [currentValue]);

	const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
		const value = event.target.value;
		setQuery(value);
		if (timer.current) clearTimeout(timer.current);
		if (searchDelayMs > 0) timer.current = setTimeout(() => callback.current(value), searchDelayMs);
		else callback.current(value);
	};

	return (
		<Input
			className={classNames(styles.input, widthVariant === 'compact' && styles.compact, className)}
			placeholder={placeholder}
			value={query}
			onChange={handleChange}
			prefix={<Icon icon="search" size={20} color="black-300" />}
		/>
	);
};
