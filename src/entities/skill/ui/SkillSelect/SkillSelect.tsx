'use client';

import { type ComponentProps, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { useTranslations } from 'next-intl';

import { Dropdown, Option } from '@/shared/ui/Dropdown';
import { SelectWithChips } from '@/shared/ui/SelectWithChips';
import { Text } from '@/shared/ui/Text';

import { getSkills } from '../../api/getSkills';
import type { Skill } from '../../model/types/skill';
import { SkillSelectSkeleton } from './SkillSelect.skeleton';

export type SkillSelectProps = Pick<
	ComponentProps<typeof Dropdown>,
	'className' | 'prefix' | 'disabled'
> & {
	value: number | number[];
	onChange: (value: number[]) => void;
	selectedSpecializations?: number[];
	hasMultiple?: boolean;
	withSpecialization?: boolean;
	preserveValueWhenOptionsEmpty?: boolean;
};

export const SkillSelect = ({
	value,
	onChange,
	selectedSpecializations,
	hasMultiple = true,
	withSpecialization = true,
	preserveValueWhenOptionsEmpty = false,
	disabled,
	className,
	prefix,
}: SkillSelectProps) => {
	const t = useTranslations('skill');
	const [skills, setSkills] = useState<Skill[]>([]);
	const [knownSkills, setKnownSkills] = useState<Record<number, Skill>>({});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(false);
	const current = useRef({
		value,
		onChange,
		preserveValueWhenOptionsEmpty,
		disabled,
		selectedSpecializations,
		withSpecialization,
	});
	useLayoutEffect(() => {
		current.current = {
			value,
			onChange,
			preserveValueWhenOptionsEmpty,
			disabled,
			selectedSpecializations,
			withSpecialization,
		};
	}, [
		value,
		onChange,
		preserveValueWhenOptionsEmpty,
		disabled,
		selectedSpecializations,
		withSpecialization,
	]);
	const specializationsKey = JSON.stringify(selectedSpecializations ?? []);
	useEffect(() => {
		let active = true;
		const specializations = JSON.parse(specializationsKey) as number[];
		const isCurrent = () =>
			active &&
			JSON.stringify(current.current.selectedSpecializations ?? []) === specializationsKey &&
			current.current.withSpecialization === withSpecialization;
		const load = async () => {
			setError(false);
			if (withSpecialization && !specializations.length) {
				setSkills([]);
				setLoading(false);
				return;
			}
			setLoading(true);
			try {
				const result = await getSkills({ limit: 100, specializations });
				if (!isCurrent()) return;
				setSkills(result.data);
				setKnownSkills((known) => ({
					...known,
					...Object.fromEntries(result.data.map((skill) => [skill.id, skill])),
				}));
				const {
					value: latest,
					onChange: update,
					preserveValueWhenOptionsEmpty: preserve,
					disabled: isDisabled,
				} = current.current;
				if (
					!isDisabled &&
					result.page === 1 &&
					Number.isInteger(result.total) &&
					result.total >= 0 &&
					result.data.length === result.total &&
					Array.isArray(latest) &&
					!(preserve && !result.data.length)
				) {
					const filtered = latest.filter((id) => result.data.some((skill) => skill.id === id));
					if (filtered.length !== latest.length) update(filtered);
				}
			} catch {
				if (isCurrent()) setError(true);
			} finally {
				if (isCurrent()) setLoading(false);
			}
		};
		void load();
		return () => {
			active = false;
		};
	}, [specializationsKey, withSpecialization]);
	const selected = Array.isArray(value) ? value : value !== undefined ? [value] : [];
	const options = skills
		.filter((skill) => !hasMultiple || !selected.includes(skill.id))
		.map((skill) => ({ label: skill.title, value: String(skill.id) }));
	const dictionary = {
		...Object.fromEntries(selected.map((id) => [id, { id, title: String(id) }])),
		...knownSkills,
	};
	const handleChange = (next?: string) => {
		if (disabled || !next) return;
		const id = Number(next);
		onChange(hasMultiple ? [...selected, id] : [id]);
	};
	if (loading) return <SkillSelectSkeleton />;
	if (error)
		return (
			<div role="alert">
				<Text variant="body3">{t('select.error')}</Text>
			</div>
		);
	if (!hasMultiple)
		return (
			<Dropdown
				className={className}
				prefix={prefix}
				size="S"
				label={options.length ? t('select.choose') : t('select.empty')}
				disabled={disabled}
				value={dictionary[selected[0]]?.title ?? ''}
				onSelect={(next) => handleChange(String(next))}
			>
				{options.map((option) => (
					<Option key={option.value} {...option} />
				))}
			</Dropdown>
		);
	return (
		<SelectWithChips
			className={className}
			prefix={prefix}
			title={t('select.selected')}
			options={options}
			onChange={handleChange}
			selectedItems={selected}
			handleDeleteItem={(id) => () => {
				if (!disabled) onChange(selected.filter((item) => item !== id));
			}}
			itemsDictionary={dictionary}
			placeholder={options.length ? t('select.choose') : t('select.empty')}
			disabled={disabled}
		/>
	);
};
