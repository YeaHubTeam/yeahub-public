'use client';

import { useEffect, useState } from 'react';

import classNames from 'classnames';
import { useTranslations } from 'next-intl';

import { Card } from '@/shared/ui/Card';
import { Flex } from '@/shared/ui/Flex';
import { Icon } from '@/shared/ui/Icon';
import { Input } from '@/shared/ui/Input';
import { TablePagination } from '@/shared/ui/TablePagination';
import { Text } from '@/shared/ui/Text';

import { getTasksList } from '../../api/getTasks';
import type { TaskData } from './ChooseTasksDrawer';
import styles from './ChooseTasksDrawer.module.css';

const LIMIT = 10;
export const TasksSearchList = ({
	selectedTasks,
	handleSelectTask,
	handleUnselectTask,
	isOpen,
}: {
	selectedTasks: TaskData[];
	handleSelectTask: (task: TaskData) => void;
	handleUnselectTask: (id: string) => void;
	isOpen: boolean;
}) => {
	const t = useTranslations('translation');
	const [search, setSearch] = useState('');
	const [query, setQuery] = useState('');
	const [page, setPage] = useState(1);
	const key = JSON.stringify([isOpen, search, query, page]);
	const [request, setRequest] = useState({ key, version: 0 });
	const version = request.key === key ? request.version : request.version + 1;
	if (request.key !== key) setRequest({ key, version });
	const [result, setResult] = useState<{
		version: number;
		items: TaskData[];
		total: number;
		error: boolean;
	} | null>(null);
	useEffect(() => {
		const timer = setTimeout(() => setQuery(search), 300);
		return () => clearTimeout(timer);
	}, [search]);
	useEffect(() => {
		if (!isOpen || query !== search) return;
		let active = true;
		void getTasksList({ title: query, page, limit: LIMIT })
			.then((response) => {
				if (!active) return;
				const lastPage = Math.max(1, Math.ceil(response.total / LIMIT));
				if (page > lastPage) {
					setPage(lastPage);
					return;
				}
				setResult({
					version,
					items: response.data.map(({ id, name }) => ({ id, title: name })),
					total: response.total,
					error: false,
				});
			})
			.catch(() => {
				if (active) setResult({ version, items: [], total: 0, error: true });
			});
		return () => {
			active = false;
		};
	}, [isOpen, version, page, query, search]);
	const loading = search !== query || result?.version !== version;
	const items = !loading && !result?.error ? (result?.items ?? []) : [];
	return (
		<Flex direction="column" gap="24" className={styles['drawer-content']}>
			<Input
				value={search}
				onChange={(event) => {
					setSearch(event.target.value);
					setPage(1);
				}}
				className={styles.input}
				prefix={<Icon icon="search" size={20} color="black-300" />}
				placeholder={t('taskChooser.search')}
				aria-label={t('taskChooser.search')}
			/>
			<Flex direction="column" gap="16" aria-busy={loading}>
				{loading && (
					<div role="status">
						<Text variant="body2">{t('taskChooser.loading')}</Text>
					</div>
				)}
				{!loading && result?.error && (
					<div role="alert">
						<Text variant="body2">{t('taskChooser.error')}</Text>
					</div>
				)}
				{!loading && !result?.error && items.length === 0 && (
					<Text variant="body2">{t('taskChooser.empty')}</Text>
				)}
				{items.map((task) => {
					const selected = selectedTasks.some((item) => item.id === task.id);
					return (
						<button
							type="button"
							key={task.id}
							aria-pressed={selected}
							className={styles['task-button']}
							onClick={() => (selected ? handleUnselectTask(task.id) : handleSelectTask(task))}
						>
							<Card
								withOutsideShadow
								className={classNames(styles['task-card'], selected && styles['task-card-active'])}
							>
								{task.title}
							</Card>
						</button>
					);
				})}
			</Flex>
			<TablePagination
				page={page}
				total={loading ? 0 : (result?.total ?? 0)}
				limit={LIMIT}
				onChangePage={setPage}
			/>
		</Flex>
	);
};
