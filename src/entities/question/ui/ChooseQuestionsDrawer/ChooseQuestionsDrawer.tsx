'use client';

import { useEffect, useState } from 'react';

import classNames from 'classnames';
import { useTranslations } from 'next-intl';

import PlusIcon from '@/shared/assets/icons/plus1.svg';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Chip } from '@/shared/ui/Chip';
import { Drawer } from '@/shared/ui/Drawer';
import { Dropdown, Option } from '@/shared/ui/Dropdown';
import { Flex } from '@/shared/ui/Flex';
import { Icon } from '@/shared/ui/Icon';
import { Input } from '@/shared/ui/Input';
import { TablePagination } from '@/shared/ui/TablePagination';
import { Text } from '@/shared/ui/Text';

import type {
	ChooseQuestion,
	ChooseQuestionsResult,
	ReadChooseQuestions,
} from '../../model/types/chooseQuestions';
import styles from './ChooseQuestionsDrawer.module.css';

export interface ChooseQuestionsDrawerProps {
	selectedQuestions: ChooseQuestion[];
	handleSelectQuestion: (question: ChooseQuestion) => void;
	handleUnselectQuestion: (id: number) => void;
	specializations?: number[];
	read: ReadChooseQuestions;
	readSpecializations: () => Promise<{ id: number; title: string }[]>;
}
export const ChooseQuestionsDrawer = ({
	selectedQuestions,
	handleSelectQuestion,
	handleUnselectQuestion,
	specializations,
	read,
	readSpecializations,
}: ChooseQuestionsDrawerProps) => {
	const t = useTranslations('translation');
	const [isOpen, setOpen] = useState(false);
	const [search, setSearch] = useState('');
	const [query, setQuery] = useState('');
	const [page, setPage] = useState(1);
	const [selectedSpec, setSelectedSpec] = useState<number | undefined>();
	const [labels, setLabels] = useState<Record<number, string>>({});
	const [specializationError, setSpecializationError] = useState(false);
	const isConstrained = (specializations?.length ?? 0) > 0;
	const allowed = Array.from(
		new Set((specializations ?? []).filter((id) => Number.isSafeInteger(id) && id > 0)),
	);
	if (selectedSpec !== undefined && isConstrained && !allowed.includes(selectedSpec)) {
		setSelectedSpec(undefined);
		setPage(1);
	}
	const activeSpec =
		isConstrained && selectedSpec !== undefined && !allowed.includes(selectedSpec)
			? undefined
			: selectedSpec;
	const canSearch = !isConstrained || activeSpec !== undefined;
	const key = JSON.stringify([isOpen, canSearch, search, query, page, activeSpec ?? null]);
	const [request, setRequest] = useState({ key, read, version: 0 });
	const changed = request.key !== key || request.read !== read;
	const version = changed ? request.version + 1 : request.version;
	if (changed) setRequest({ key, read, version });
	const [result, setResult] = useState<{ version: number; response: ChooseQuestionsResult } | null>(
		null,
	);
	useEffect(() => {
		const timer = setTimeout(() => setQuery(search), 300);
		return () => clearTimeout(timer);
	}, [search]);
	useEffect(() => {
		if (!isOpen) return;
		let active = true;
		void readSpecializations()
			.then((response) => {
				if (active) {
					setLabels(
						Object.fromEntries(
							response
								.filter(
									(item) =>
										Number.isSafeInteger(item.id) && item.id > 0 && typeof item.title === 'string',
								)
								.map((item) => [item.id, item.title]),
						),
					);
					setSpecializationError(false);
				}
			})
			.catch(() => {
				if (active) setSpecializationError(true);
			});
		return () => {
			active = false;
		};
	}, [isOpen, readSpecializations]);
	useEffect(() => {
		if (!isOpen || !canSearch || search !== query) return;
		let active = true;
		void read({
			title: query,
			page,
			limit: 10,
			...(activeSpec === undefined ? {} : { specializationId: activeSpec }),
		})
			.then((response) => {
				if (!active) return;
				if (response.status === 'success') {
					const lastPage = Math.max(1, Math.ceil(response.total / 10));
					if (page > lastPage) {
						setPage(lastPage);
						return;
					}
				}
				setResult({ version, response });
			})
			.catch(() => {
				if (active) setResult({ version, response: { status: 'error' } });
			});
		return () => {
			active = false;
		};
	}, [isOpen, canSearch, search, query, page, activeSpec, version, read]);
	const loading = canSearch && (search !== query || result?.version !== version);
	const data =
		!loading && result?.version === version && result.response.status === 'success'
			? result.response
			: null;
	const error = !loading && result?.version === version && result.response.status !== 'success';
	const chooseSpec = (id: number) => {
		if (!Number.isSafeInteger(id) || id < 1 || (isConstrained && !allowed.includes(id))) return;
		setSelectedSpec(id);
		setPage(1);
	};
	return (
		<>
			<Flex className={selectedQuestions.length ? styles.column : styles.row}>
				<Flex gap="120" className={styles.summary}>
					<Flex className={styles['text-wrapper']} direction="column" gap="8">
						<Text variant="body4">{t('questionChooser.title')}</Text>
						<Text variant="body2">{t('questionChooser.description')}</Text>
					</Flex>
					<Flex direction="column" gap="24" className={styles['selected-tasks']}>
						<Text variant="body3-accent">
							{t('questionChooser.selected', { count: selectedQuestions.length })}
						</Text>
						<Flex direction="column" gap="16">
							{selectedQuestions.map((question) => (
								<Chip
									key={question.id}
									className={styles.chip}
									theme="primary"
									label={question.title}
									onDelete={() => handleUnselectQuestion(question.id)}
								/>
							))}
						</Flex>
					</Flex>
				</Flex>
				<Button type="button" onClick={() => setOpen(true)} className={styles['add-button']}>
					{t('create')}
					<PlusIcon className={styles['plus-svg']} aria-hidden="true" />
				</Button>
			</Flex>
			<Drawer
				isOpen={isOpen}
				onClose={() => setOpen(false)}
				rootName="body"
				width={708}
				className={styles.drawer}
				hasCloseButton
			>
				<Flex direction="column" gap="24" className={styles['drawer-content']}>
					<Dropdown
						size="S"
						label={t('questionChooser.chooseSpecialization')}
						value={activeSpec ? (labels[activeSpec] ?? String(activeSpec)) : ''}
						onSelect={(id) => chooseSpec(Number(id))}
					>
						{(isConstrained ? allowed : Object.keys(labels).map(Number)).map((id) => (
							<Option key={id} value={id} label={labels[id] ?? String(id)} />
						))}
					</Dropdown>
					{specializationError && (
						<div role="alert">
							<Text variant="body2">{t('questionChooser.specializationError')}</Text>
						</div>
					)}
					{!isConstrained && activeSpec !== undefined && (
						<Button
							type="button"
							onClick={() => {
								setSelectedSpec(undefined);
								setPage(1);
							}}
						>
							{t('questionChooser.clearSpecialization')}
						</Button>
					)}
					<Input
						value={search}
						onChange={(event) => {
							setSearch(event.target.value);
							setPage(1);
						}}
						className={styles.input}
						prefix={<Icon icon="search" size={20} color="black-300" />}
						placeholder={t('questionChooser.search')}
						aria-label={t('questionChooser.search')}
					/>
					{!canSearch && <Text variant="body2">{t('questionChooser.chooseSpecialization')}</Text>}
					<Flex direction="column" gap="16" aria-busy={loading}>
						{loading && (
							<div role="status">
								<Text variant="body2">{t('questionChooser.loading')}</Text>
							</div>
						)}
						{error && (
							<div role="alert">
								<Text variant="body2">{t('questionChooser.error')}</Text>
							</div>
						)}
						{data && data.data.length === 0 && (
							<Text variant="body2">{t('questionChooser.empty')}</Text>
						)}
						{data?.data.map((question) => {
							const selected = selectedQuestions.some((item) => item.id === question.id);
							return (
								<button
									type="button"
									key={question.id}
									aria-pressed={selected}
									className={styles['task-button']}
									onClick={() =>
										selected ? handleUnselectQuestion(question.id) : handleSelectQuestion(question)
									}
								>
									<Card
										withOutsideShadow
										className={classNames(
											styles['task-card'],
											selected && styles['task-card-active'],
										)}
									>
										{question.title}
									</Card>
								</button>
							);
						})}
					</Flex>
					<TablePagination page={page} total={data?.total ?? 0} limit={10} onChangePage={setPage} />
				</Flex>
			</Drawer>
		</>
	);
};
