'use client';

import { type ComponentProps, useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';

import { Dropdown, DropdownSkeleton, Option } from '@/shared/ui/Dropdown';
import { SelectWithChips } from '@/shared/ui/SelectWithChips';
import { Text } from '@/shared/ui/Text';

import { getResourceTypes } from '../../api/getResourceTypes';
import type { ResourceType } from '../../model/types/resource';

export type ResourcesSelectProps = Pick<
	ComponentProps<typeof Dropdown>,
	'className' | 'prefix' | 'disabled'
> & {
	value: string | string[];
	onChange: (value: string | string[]) => void;
	hasMultiple?: boolean;
	disabled?: boolean;
};
export const ResourcesSelect = ({
	value,
	onChange,
	hasMultiple,
	disabled,
	className,
	prefix,
}: ResourcesSelectProps) => {
	const t = useTranslations('translation');
	const [data, setData] = useState<ResourceType[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	useEffect(() => {
		let active = true;
		const load = async () => {
			try {
				const response = await getResourceTypes();
				if (active) setData(response);
			} catch {
				if (active) setError(true);
			} finally {
				if (active) setLoading(false);
			}
		};
		void load();
		return () => {
			active = false;
		};
	}, []);
	const selected = Array.isArray(value) ? value : value ? [value] : [];
	const items = data.map((item) => ({
		id: item.code,
		title: t.has(`selectors.resources.types.${item.code}`)
			? t(`selectors.resources.types.${item.code}`)
			: item.description,
	}));
	const options = items
		.filter((item) => !hasMultiple || !selected.includes(item.id))
		.map((item) => ({ value: item.id, label: item.title }));
	const dictionary = {
		...Object.fromEntries(selected.map((id) => [id, { id, title: id }])),
		...Object.fromEntries(items.map((item) => [item.id, item])),
	};
	const change = (next?: string) => {
		if (!disabled && next) onChange(hasMultiple ? [...selected, next] : next);
	};
	if (loading) return <DropdownSkeleton size="S" />;
	if (error)
		return (
			<div role="alert">
				<Text variant="body3">{t('selectors.resources.error')}</Text>
			</div>
		);
	if (!hasMultiple)
		return (
			<Dropdown
				className={className}
				prefix={prefix}
				disabled={disabled}
				label={options.length ? t('selectors.resources.choose') : t('selectors.resources.empty')}
				value={dictionary[selected[0]]?.title ?? ''}
				onSelect={(next) => change(String(next))}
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
			disabled={disabled}
			title={t('selectors.resources.selected')}
			options={options}
			onChange={change}
			selectedItems={selected}
			handleDeleteItem={(id) => () => {
				if (!disabled) onChange(selected.filter((item) => item !== id));
			}}
			itemsDictionary={dictionary}
			placeholder={
				options.length ? t('selectors.resources.choose') : t('selectors.resources.empty')
			}
		/>
	);
};
