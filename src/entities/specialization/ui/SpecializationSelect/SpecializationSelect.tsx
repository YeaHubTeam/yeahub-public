'use client';

import { ComponentProps, useEffect, useMemo, useState } from 'react';

import { useTranslations } from 'next-intl';

import { Specializations, i18Namespace } from '@/shared/config';
import { Dropdown, Option } from '@/shared/ui/Dropdown';
import { SelectWithChips } from '@/shared/ui/SelectWithChips';
import { Text } from '@/shared/ui/Text';

import { getSpecializations } from '../../api/getSpecializations';
import type { Specialization } from '../../model/types/specialization';

export type SpecializationSelectProps = Omit<
	ComponentProps<typeof Dropdown>,
	'options' | 'type' | 'value' | 'onChange' | 'children'
> & {
	value: number | number[];
	onChange: (value: number[] | number) => void;
	hasMultiple?: boolean;
	disabled?: boolean;
	selectedSpecializationItems?: number[];
};

export const SpecializationSelect = ({
	onChange,
	value,
	hasMultiple,
	disabled,
	selectedSpecializationItems,
	prefix,
	className,
}: SpecializationSelectProps) => {
	const t = useTranslations(i18Namespace.specialization);
	const [specializationsData, setSpecializationsData] = useState<{ data: Specialization[] } | null>(
		null,
	);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState(false);

	const [selectedSpecializations, setSelectedSpecializations] = useState<number[]>(
		Array.isArray(value) ? value : value !== undefined ? [value] : [],
	);
	const currentSelection = selectedSpecializationItems ?? selectedSpecializations;

	useEffect(() => {
		let active = true;
		const loadSpecializations = async () => {
			setIsLoading(true);
			try {
				const result = await getSpecializations({ limit: 100 });
				if (active) setSpecializationsData(result);
			} catch {
				if (active) setError(true);
			} finally {
				if (active) setIsLoading(false);
			}
		};

		void loadSpecializations();
		return () => {
			active = false;
		};
	}, []);

	const handleChange = (newValue: string | undefined) => {
		if (disabled || !newValue) return;
		const numValue = +newValue;

		if (hasMultiple) {
			const updates = [...currentSelection, numValue];
			if (!selectedSpecializationItems) setSelectedSpecializations(updates);
			onChange(updates);
		} else {
			if (!selectedSpecializationItems) setSelectedSpecializations([numValue]);
			onChange(numValue);
		}
	};

	const handleDeleteSpecialization = (id: number) => () => {
		if (disabled) return;
		const updates = currentSelection.filter((specializationId) => specializationId !== id);
		if (!selectedSpecializationItems) setSelectedSpecializations(updates);
		onChange(updates);
	};

	const options = useMemo(() => {
		const data = specializationsData?.data || [];

		if (hasMultiple) {
			return data
				.map((specialization) => ({
					label: specialization.title,
					value: specialization.id.toString(),
					limit: 100,
				}))
				.filter((specialization) => !currentSelection.includes(+specialization.value));
		} else {
			return data.map((specialization) => ({
				label: specialization.title,
				value: specialization.id.toString(),
				limit: 100,
			}));
		}
	}, [currentSelection, specializationsData, hasMultiple]);

	const specializationsDictionary = useMemo(() => {
		const emptySpecialization: Specialization = {
			id: 0,
			title: t(Specializations.SELECT_CHOOSE),
			slug: '',
			imageSrc: null,
			description: '',
		};

		const data = specializationsData?.data || [];
		const selectedIds = [...currentSelection, ...(Array.isArray(value) ? value : [value])];
		const selectedFallbacks = Object.fromEntries(
			selectedIds
				.filter((id) => id !== 0)
				.map((id) => [id, { id, title: String(id), slug: '', imageSrc: null, description: '' }]),
		);
		return data.reduce(
			(acc, specialization) => {
				acc[specialization.id] = specialization;
				return acc;
			},
			{ ...selectedFallbacks, 0: emptySpecialization } as Record<number, Specialization>,
		);
	}, [specializationsData, t, currentSelection, value]);

	if (isLoading) {
		return (
			<div className="animate-pulse">
				<div className="h-10 bg-gray-200 rounded-lg"></div>
			</div>
		);
	}

	if (error)
		return (
			<div role="alert">
				<Text variant="body3">{t('select.error')}</Text>
			</div>
		);

	if (!hasMultiple) {
		return (
			<Dropdown
				size="S"
				label={options.length ? t(Specializations.SELECT_CHOOSE) : t(Specializations.SELECT_EMPTY)}
				disabled={disabled}
				value={specializationsDictionary[Array.isArray(value) ? value[0] : value]?.title ?? ''}
				onSelect={(val) => handleChange(String(val))}
				prefix={prefix}
				className={className}
			>
				{options.map((option) => (
					<Option value={option.value} label={option.label} key={option.value} />
				))}
			</Dropdown>
		);
	}

	return (
		<SelectWithChips
			size="S"
			title={t(Specializations.SELECT_SELECTED)}
			options={options}
			onChange={handleChange}
			selectedItems={currentSelection}
			handleDeleteItem={handleDeleteSpecialization}
			itemsDictionary={specializationsDictionary}
			placeholder={
				options.length ? t(Specializations.SELECT_CHOOSE) : t(Specializations.SELECT_EMPTY)
			}
			disabled={disabled}
		/>
	);
};
