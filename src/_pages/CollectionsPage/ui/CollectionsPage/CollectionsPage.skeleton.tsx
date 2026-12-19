'use client';

import { CollectionsPreviewSkeleton } from '@/entities/collection';
import { SpecializationsListFieldSkeleton } from '@/entities/specialization';
import { BaseFilterSectionSkeleton } from '@/shared/ui/BaseFilterSection';
import { CardSkeleton } from '@/shared/ui/Card';
import { Flex } from '@/shared/ui/Flex';
import { SearchInputSkeleton } from '@/shared/ui/SearchInput';
import { Skeleton } from '@/shared/ui/Skeleton';
import { TablePaginationSkeleton } from '@/shared/ui/TablePagination';

import styles from './CollectionsPage.module.css';

export const CollectionsPageSkeleton = () => {
	return (
		<Flex gap="24" align="start">
			<CardSkeleton className={styles['collections-card']}>
				<Flex direction="column" gap="24">
					<Skeleton height={28} width={180} />
					<Flex direction="column" gap="16">
						{[...Array(6)].map((_, index) => (
							<CollectionsPreviewSkeleton key={index} />
						))}
					</Flex>
					<div className={styles.pagination}>
						<TablePaginationSkeleton />
					</div>
				</Flex>
			</CardSkeleton>

			<CardSkeleton className={styles['filters-card']}>
				<Flex direction="column" gap="24">
					<SearchInputSkeleton />
					<SpecializationsListFieldSkeleton />
					<BaseFilterSectionSkeleton length={2} />
				</Flex>
			</CardSkeleton>
		</Flex>
	);
};
