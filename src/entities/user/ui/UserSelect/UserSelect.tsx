'use client';

import { useEffect, useState } from 'react';
import type { ComponentProps } from 'react';

import { useTranslations } from 'next-intl';

import { Dropdown, Option } from '@/shared/ui/Dropdown';
import { Flex } from '@/shared/ui/Flex';
import { Text } from '@/shared/ui/Text';

type Item = { id: string; label: string };
type Result =
	| { status: 'success'; items: Item[] }
	| { status: 'unauthenticated' | 'refresh-required' | 'forbidden' | 'error' };
export type UserSelectAction = (input: { search: string } | { id: string }) => Promise<Result>;
export type UserSelectProps = Pick<ComponentProps<typeof Dropdown>, 'className' | 'prefix'> & {
	value?: string;
	onChange: (value?: string) => void;
	disabled?: boolean;
	title?: string;
	placeholder?: string;
	showLabel?: boolean;
	syncSearchValueWithSelected?: boolean;
	read: UserSelectAction;
};

export const UserSelect = ({
	value,
	onChange,
	disabled,
	className,
	prefix,
	title,
	placeholder,
	showLabel = true,
	syncSearchValueWithSelected = false,
	read,
}: UserSelectProps) => {
	const t = useTranslations('translation');
	const [input, setInput] = useState<{ value: string | undefined; text: string | null }>({
		value,
		text: null,
	});
	const [debounced, setDebounced] = useState('');
	const [result, setResult] = useState<{ query: string; items: Item[]; error: boolean } | null>(
		null,
	);
	const [known, setKnown] = useState<Record<string, string>>({});
	const [lookup, setLookup] = useState<{
		id: string | undefined;
		state: 'idle' | 'loading' | 'success' | 'error';
	}>({ id: value || undefined, state: value ? 'loading' : 'idle' });
	if (lookup.id !== (value || undefined))
		setLookup({ id: value || undefined, state: value ? 'loading' : 'idle' });
	if (input.value !== value) setInput({ value, text: null });
	const text = input.value === value ? input.text : null;
	const query = text ?? '';

	useEffect(() => {
		const timer = setTimeout(() => setDebounced(query), 500);
		return () => clearTimeout(timer);
	}, [query]);
	useEffect(() => {
		if (query !== debounced) return;
		let active = true;
		void read({ search: debounced })
			.then((response) => {
				if (!active) return;
				if (response.status !== 'success') {
					setResult({ query: debounced, items: [], error: true });
					return;
				}
				setResult({ query: debounced, items: response.items, error: false });
				setLookup((previous) =>
					previous.state === 'error' && response.items.some((item) => item.id === previous.id)
						? { ...previous, state: 'success' }
						: previous,
				);
				setKnown((previous) => ({
					...previous,
					...Object.fromEntries(response.items.map((item) => [item.id, item.label])),
				}));
			})
			.catch(() => {
				if (active) setResult({ query: debounced, items: [], error: true });
			});
		return () => {
			active = false;
		};
	}, [debounced, query, read]);
	useEffect(() => {
		if (!value) return;
		let active = true;
		void read({ id: value })
			.then((response) => {
				if (!active) return;
				const item =
					response.status === 'success'
						? response.items.find((candidate) => candidate.id === value)
						: undefined;
				if (!item) {
					setLookup({ id: value, state: 'error' });
					return;
				}
				setKnown((previous) => ({ ...previous, [item.id]: item.label }));
				setLookup({ id: value, state: 'success' });
				if (syncSearchValueWithSelected)
					setInput((previous) => (previous.value === value ? { value, text: null } : previous));
			})
			.catch(() => {
				if (active) setLookup({ id: value, state: 'error' });
			});
		return () => {
			active = false;
		};
	}, [read, value, syncSearchValueWithSelected]);

	const pending = debounced !== query || result?.query !== debounced;
	const options = pending || result?.error ? [] : (result?.items ?? []);
	const selectedLabel = value ? (known[value] ?? value) : '';
	const display = text ?? selectedLabel;
	const placeholderText = placeholder ?? t('selectors.users.placeholder');
	return (
		<Flex direction="column" align="start" gap="8">
			{showLabel && (
				<Text variant="body2" color="black-700">
					{title ?? t('selectors.users.title')}
				</Text>
			)}
			<Dropdown
				size="S"
				className={className}
				prefix={prefix}
				label={placeholderText}
				disabled={disabled}
				isInput
				inputValue={display}
				aria-busy={pending || (lookup.id === value && lookup.state === 'loading')}
				filterOptions={false}
				onChangeValue={(next) => {
					if (!disabled) setInput({ value, text: next });
				}}
				onChangeFilterValue={() => {
					if (disabled) return;
					setInput({ value, text: '' });
					onChange(undefined);
				}}
				onSelect={(next) => {
					if (disabled) return;
					const item = options.find((option) => option.id === String(next));
					if (!item) return;
					setKnown((previous) => ({ ...previous, [item.id]: item.label }));
					setInput({ value: item.id, text: null });
					onChange(item.id);
				}}
			>
				{options.length
					? options.map((item) => <Option key={item.id} value={item.id} label={item.label} />)
					: !pending && !result?.error
						? [<Option key="empty" value="" label={t('selectors.empty')} disabled />]
						: []}
			</Dropdown>
			{value && lookup.id === value && lookup.state === 'loading' && (
				<div role="status">
					<Text variant="body3">{t('selectors.selectedLoading')}</Text>
				</div>
			)}
			{value && lookup.id === value && lookup.state === 'error' && (
				<div role="alert">
					<Text variant="body3">{t('selectors.selectedError')}</Text>
				</div>
			)}
			{result?.error && !pending && (
				<div role="alert">
					<Text variant="body3">{t('selectors.error')}</Text>
				</div>
			)}
		</Flex>
	);
};
