'use client';

import { ComponentProps, useEffect, useMemo, useState } from 'react';

import { useTranslations } from 'next-intl';

import { Companies, i18Namespace } from '@/shared/config';
import { Dropdown, Option } from '@/shared/ui/Dropdown';
import { SelectWithChips } from '@/shared/ui/SelectWithChips';
import { Text } from '@/shared/ui/Text';

import { useCompanies } from '../../model/hooks/useCompanies';
import type { Company } from '../../model/types/company';

export type CompaniesSelectProps = Omit<
	ComponentProps<typeof Dropdown>,
	'options' | 'type' | 'value' | 'onChange' | 'children'
> & {
	value?: string | string[];
	onChange: (value?: string[] | string) => void;
	hasMultiple?: boolean;
	disabled?: boolean;
	serverSearch?: boolean;
};

export const CompaniesSelect = ({
	onChange,
	value,
	hasMultiple,
	disabled,
	serverSearch = false,
	prefix,
	className,
}: CompaniesSelectProps) => {
	const [searchTerm, setSearchTerm] = useState('');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	useEffect(() => {
		if (!serverSearch) return;
		const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300);
		return () => clearTimeout(timer);
	}, [searchTerm, serverSearch]);
	const t = useTranslations(i18Namespace.company);
	const {
		data: companies,
		loading,
		error,
	} = useCompanies({
		limit: 100,
		...(serverSearch && debouncedSearch
			? { titleOrLegalNameOrDescriptionSearch: debouncedSearch }
			: {}),
	});

	const selectedCompanies = useMemo(
		() => (Array.isArray(value) ? value : value ? [value] : []),
		[value],
	);

	const options = useMemo(() => {
		const data = companies?.data ?? [];

		return data
			.map((company) => ({
				label: company.title,
				value: company.id,
			}))
			.filter((company) => !hasMultiple || !selectedCompanies.includes(company.value));
	}, [companies, hasMultiple, selectedCompanies]);

	const [knownCompanies, setKnownCompanies] = useState<Record<string, Company>>({});
	const selectedKey = JSON.stringify(selectedCompanies);
	useEffect(() => {
		const selectedIds = JSON.parse(selectedKey) as string[];
		const relevant = (companies?.data ?? []).filter((company) => selectedIds.includes(company.id));
		if (!relevant.length) return;
		let active = true;
		queueMicrotask(() => {
			if (!active) return;
			setKnownCompanies((previous) => {
				const next = { ...previous };
				let changed = false;
				for (const company of relevant) {
					if (next[company.id] !== company) {
						next[company.id] = company;
						changed = true;
					}
				}
				return changed ? next : previous;
			});
		});
		return () => {
			active = false;
		};
	}, [companies, selectedKey]);
	const selectedValue = Array.isArray(value) ? value[0] : value;

	const [editing, setEditing] = useState<{ key: string | undefined; text: string | null }>(() => ({
		key: selectedValue,
		text: null,
	}));
	if (editing.key !== selectedValue) {
		setEditing({ key: selectedValue, text: null });
		if (serverSearch) setSearchTerm('');
	}
	const searchValue =
		editing.key === selectedValue && editing.text !== null
			? editing.text
			: (options.find((option) => option.value === selectedValue)?.label ??
				(selectedValue ? (knownCompanies[selectedValue]?.title ?? selectedValue) : undefined) ??
				'');

	const companiesDictionary = useMemo(() => {
		const data = companies?.data ?? [];

		return data.reduce(
			(acc, company) => {
				acc[company.id] = company;
				return acc;
			},
			{
				...Object.fromEntries(selectedCompanies.map((id) => [id, { id, title: id }])),
				...knownCompanies,
			} as Record<string, Company>,
		);
	}, [companies, knownCompanies, selectedCompanies]);

	const searchPending = serverSearch && (loading || searchTerm !== debouncedSearch);

	const handleChange = (newValue: string | undefined) => {
		if (disabled || !newValue) return;

		if (hasMultiple) {
			if (serverSearch) {
				const selected = companies?.data.find((company) => company.id === newValue);
				if (selected) setKnownCompanies((previous) => ({ ...previous, [selected.id]: selected }));
				setSearchTerm('');
			}
			onChange([...selectedCompanies, newValue]);
			return;
		}

		onChange(newValue);
	};

	const handleDeleteCompany = (id: string) => () => {
		if (disabled) return;

		onChange(selectedCompanies.filter((companyId) => companyId !== id));
	};

	if (!hasMultiple) {
		return (
			<>
				<Dropdown
					aria-busy={searchPending}
					isInput
					size="S"
					label={t(Companies.SELECT_CHOOSE)}
					disabled={disabled}
					inputValue={searchValue}
					onChangeValue={(next) => {
						setEditing({ key: selectedValue, text: next });
						if (serverSearch) setSearchTerm(next);
					}}
					filterOptions={!serverSearch}
					onChangeFilterValue={() => {
						setEditing({ key: selectedValue, text: '' });
						setSearchTerm('');
						onChange(undefined);
					}}
					onSelect={(val) => {
						if (disabled) return;
						const selected = options.find((option) => option.value === val);
						const selectedCompany = companies?.data.find((company) => company.id === String(val));
						if (selectedCompany)
							setKnownCompanies((previous) => ({
								...previous,
								[selectedCompany.id]: selectedCompany,
							}));

						onChange(String(val));
						setEditing({ key: selectedValue, text: selected?.label ?? '' });
						setSearchTerm('');
					}}
					prefix={prefix}
					className={className}
				>
					{(serverSearch && (searchPending || error) ? [] : options).map((option) => (
						<Option value={option.value} label={option.label} key={option.value} />
					))}
				</Dropdown>
				{serverSearch && Boolean(error) && (
					<div role="alert">
						<Text variant="body3">{t('select.error')}</Text>
					</div>
				)}
			</>
		);
	}

	return (
		<>
			<SelectWithChips
				size="S"
				className={className}
				prefix={prefix}
				title={t(Companies.SELECT_SELECTED)}
				options={serverSearch && (searchPending || error) ? [] : options}
				onChange={handleChange}
				selectedItems={selectedCompanies}
				handleDeleteItem={handleDeleteCompany}
				itemsDictionary={companiesDictionary}
				placeholder={t(Companies.SELECT_CHOOSE)}
				disabled={disabled}
				isInput={serverSearch}
				inputValue={serverSearch ? searchTerm : undefined}
				onChangeValue={
					serverSearch
						? (next) => {
								if (!disabled) setSearchTerm(next);
							}
						: undefined
				}
				filterOptions={!serverSearch}
				aria-busy={searchPending}
			/>
			{serverSearch && Boolean(error) && (
				<div role="alert">
					<Text variant="body3">{t('select.error')}</Text>
				</div>
			)}
		</>
	);
};
