'use client';

import { ComponentProps, useCallback, useEffect, useMemo, useState } from 'react';

import { BaseQueryFn, TypedUseQuery } from '@reduxjs/toolkit/query/react';
import { useTranslations } from 'next-intl';

import { i18Namespace } from '@/shared/config';
import { Response } from '@/shared/libs';
import { Dropdown, Option } from '@/shared/ui/Dropdown';
import { Flex } from '@/shared/ui/Flex';
import { Text } from '@/shared/ui/Text';

import { KeywordSelectSkeleton } from './KeywordSelect.skeleton';
import { useKeywordDebounce } from './useKeywordDebounce';

export type KeywordSelectProps = Omit<
	ComponentProps<typeof Dropdown>,
	| 'options'
	| 'type'
	| 'value'
	| 'onChange'
	| 'children'
	| 'onSelect'
	| 'isInput'
	| 'inputValue'
	| 'onChangeValue'
	| 'onChangeFilterValue'
> & {
	value?: string;
	onChange: (value?: string) => void;
	disabled?: boolean;
	selectedKeywords?: string[];
	showLabel?: boolean;
	showSelected?: boolean;
	getKeywordsQuery: TypedUseQuery<
		Response<string[]>,
		{
			page?: number;
			limit?: number;
			title?: string;
		},
		BaseQueryFn
	>;
};

export const KeywordSelect = ({
	value,
	onChange,
	disabled,
	selectedKeywords = [],
	showLabel = true,
	showSelected = true,
	getKeywordsQuery,
	label,
	size = 'S',
	...dropdownProps
}: KeywordSelectProps) => {
	const t = useTranslations(i18Namespace.translation);
	const [searchValue, setSearchValue] = useState('');
	const [debouncedValue, setDebouncedValue] = useState('');
	const [previousValue, setPreviousValue] = useState(value);
	if (previousValue !== value) {
		setPreviousValue(value);
		setSearchValue('');
		setDebouncedValue('');
	}

	const { run: debouncedSetValue, cancel: cancelDebounce } = useKeywordDebounce((value: string) => {
		setDebouncedValue(value);
	}, 500);

	const resetSearch = useCallback(() => {
		cancelDebounce();
		setSearchValue('');
		setDebouncedValue('');
	}, [cancelDebounce]);

	useEffect(() => {
		cancelDebounce();
	}, [value, cancelDebounce]);

	const { data: keywordsResponse, isLoading } = getKeywordsQuery({
		limit: 100,
		title: debouncedValue,
	});

	const handleChange = (newValue?: string) => {
		if (disabled) return;
		onChange(newValue);
	};

	const emptyKeyword = {
		value: '',
		label: t('keyword.placeholder'),
	};

	const handleSearchChange = (val: string) => {
		setSearchValue(val);
		debouncedSetValue(val);
	};

	const onClearFilterValue = () => {
		if (disabled) return;
		resetSearch();
		onChange(undefined);
	};

	const options = useMemo(() => {
		const keywords = keywordsResponse?.data || [];

		const availableKeywords = keywords.filter((keyword) => !selectedKeywords.includes(keyword));

		const filteredKeywords = searchValue
			? availableKeywords.filter((keyword) =>
					keyword.toLowerCase().includes(searchValue.toLowerCase()),
				)
			: availableKeywords;

		return filteredKeywords.map((keyword) => ({
			value: keyword,
			label: keyword,
		}));
	}, [searchValue, keywordsResponse, selectedKeywords]);

	const selectedKeyword = options.find((option) => option.value === value) || emptyKeyword;
	const notFoundText = t('keyword.not.found');
	const displayValue =
		options.length === 0
			? notFoundText
			: !showSelected
				? t('keyword.placeholder')
				: searchValue || selectedKeyword.label;

	if (isLoading && !keywordsResponse) return <KeywordSelectSkeleton />;

	return (
		<Flex direction="column" align="start" gap="8">
			{showLabel && (
				<Text variant="body2" color="black-700">
					{t('keyword.label')}
				</Text>
			)}
			<Dropdown
				{...dropdownProps}
				size={size}
				label={label ?? (showSelected ? selectedKeyword.label : t('keyword.placeholder'))}
				disabled={disabled}
				value={displayValue}
				isInput={true}
				inputValue={searchValue}
				onChangeValue={handleSearchChange}
				onChangeFilterValue={onClearFilterValue}
				onSelect={(val) => {
					if (val === 'not-found') return;

					if (disabled) return;
					resetSearch();
					handleChange(String(val));
				}}
			>
				{options.length === 0 ? (
					<Option
						value="not-found"
						label={searchValue ? notFoundText : t('keyword.not.exist')}
						disabled
					/>
				) : (
					options.map((option) => (
						<Option key={option.value} value={option.value} label={option.label} />
					))
				)}
			</Dropdown>
		</Flex>
	);
};
