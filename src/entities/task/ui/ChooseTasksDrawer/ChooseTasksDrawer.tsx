'use client';

import { useState } from 'react';

import { useTranslations } from 'next-intl';

import PlusIcon from '@/shared/assets/icons/plus1.svg';
import { Button } from '@/shared/ui/Button';
import { Chip } from '@/shared/ui/Chip';
import { Drawer } from '@/shared/ui/Drawer';
import { Flex } from '@/shared/ui/Flex';
import { Text } from '@/shared/ui/Text';

import styles from './ChooseTasksDrawer.module.css';
import { TasksSearchList } from './TasksSearchList';

export type TaskData = { id: string; title: string };
export interface ChooseTasksDrawerProps {
	selectedTasks: TaskData[];
	handleSelectTask: (task: TaskData) => void;
	handleUnselectTask: (id: string) => void;
}
export const ChooseTasksDrawer = ({
	selectedTasks,
	handleSelectTask,
	handleUnselectTask,
}: ChooseTasksDrawerProps) => {
	const t = useTranslations('translation');
	const [isOpen, setOpen] = useState(false);
	return (
		<>
			<Flex className={selectedTasks.length ? styles.column : styles.row}>
				<Flex gap="120" className={styles.summary}>
					<Flex className={styles['text-wrapper']} direction="column" gap="8">
						<Text variant="body4">{t('taskChooser.title')}</Text>
						<Text variant="body2">{t('taskChooser.description')}</Text>
					</Flex>
					<Flex direction="column" gap="24" className={styles['selected-tasks']}>
						<Text variant="body3-accent">
							{t('taskChooser.selected', { count: selectedTasks.length })}
						</Text>
						<Flex direction="column" gap="16">
							{selectedTasks.map((task) => (
								<Chip
									key={task.id}
									className={styles.chip}
									theme="primary"
									label={task.title}
									onDelete={() => handleUnselectTask(task.id)}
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
				<TasksSearchList
					isOpen={isOpen}
					selectedTasks={selectedTasks}
					handleSelectTask={handleSelectTask}
					handleUnselectTask={handleUnselectTask}
				/>
			</Drawer>
		</>
	);
};
