'use client';

import { type ComponentProps, useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';

import { Dropdown, Option } from '@/shared/ui/Dropdown';
import { SelectWithChips } from '@/shared/ui/SelectWithChips';
import { Text } from '@/shared/ui/Text';

import { type TopicOption, getTopics } from '../../api/getTopics';
import { TopicSelectSkeleton } from './TopicSelect.skeleton';

export type TopicSelectProps = Pick<
	ComponentProps<typeof Dropdown>,
	'className' | 'prefix' | 'disabled'
> & {
	value: number | number[];
	onChange: (value: number[]) => void;
	selectedSkills?: number[];
	hasMultiple?: boolean;
};
export const TopicSelect = ({
	value,
	onChange,
	selectedSkills,
	hasMultiple = true,
	disabled,
	className,
	prefix,
}: TopicSelectProps) => {
	const t = useTranslations('translation');
	const [topics, setTopics] = useState<TopicOption[]>([]);
	const [knownTopics, setKnownTopics] = useState<Record<number, TopicOption>>({});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(false);
	const skillsKey = JSON.stringify(selectedSkills ?? []);
	useEffect(() => {
		let active = true;
		const skills = JSON.parse(skillsKey) as number[];
		const load = async () => {
			setError(false);
			if (!skills.length) {
				setTopics([]);
				setLoading(false);
				return;
			}
			setLoading(true);
			try {
				const response = await getTopics(skills);
				if (active) {
					setTopics(response.data);
					setKnownTopics((known) => ({
						...known,
						...Object.fromEntries(response.data.map((topic) => [topic.id, topic])),
					}));
				}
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
	}, [skillsKey]);
	const selected = Array.isArray(value) ? value : value !== undefined ? [value] : [];
	const options = topics
		.filter((topic) => !hasMultiple || !selected.includes(topic.id))
		.map((topic) => ({ label: topic.title, value: String(topic.id) }));
	const dictionary = {
		...Object.fromEntries(selected.map((id) => [id, { id, title: String(id) }])),
		...knownTopics,
	};
	const change = (next?: string) => {
		if (!disabled && next) onChange(hasMultiple ? [...selected, Number(next)] : [Number(next)]);
	};
	if (loading) return <TopicSelectSkeleton />;
	if (error)
		return (
			<div role="alert">
				<Text variant="body3">{t('selectors.topic.error')}</Text>
			</div>
		);
	if (!hasMultiple)
		return (
			<Dropdown
				className={className}
				prefix={prefix}
				size="S"
				disabled={disabled}
				label={options.length ? t('selectors.topic.choose') : t('selectors.topic.empty')}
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
			title={t('selectors.topic.selected')}
			options={options}
			onChange={change}
			selectedItems={selected}
			handleDeleteItem={(id) => () => {
				if (!disabled) onChange(selected.filter((item) => item !== id));
			}}
			itemsDictionary={dictionary}
			placeholder={options.length ? t('selectors.topic.choose') : t('selectors.topic.empty')}
		/>
	);
};
