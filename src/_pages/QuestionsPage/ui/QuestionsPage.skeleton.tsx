'use client';

import { AccordionSkeleton } from '@/shared/ui/Accordion';
import { CardSkeleton } from '@/shared/ui/Card';
import { Flex } from '@/shared/ui/Flex';

import styles from './QuestionsPage.module.css';

export const QuestionsPageSkeleton = () => {
	return (
		<Flex gap="20" align="start">
			<CardSkeleton className={styles.main}>
				{Array.from({ length: 15 }, (_, index) => (
					<AccordionSkeleton key={index} />
				))}
			</CardSkeleton>

			<CardSkeleton className={styles.filters}>
				{Array.from({ length: 5 }, (_, index) => (
					<AccordionSkeleton className={styles.questionsFilter} key={index} />
				))}
			</CardSkeleton>
		</Flex>
	);
};
