'use client';

import { useTranslations } from 'next-intl';

import { CollectionPreview } from '@/entities/collection';
import { GetCollectionsListResponse } from '@/entities/collection';
import {
	GetSpecializationsListResponse,
	Specialization,
	SpecializationsListField,
} from '@/entities/specialization';
import { Collections, i18Namespace } from '@/shared/config';
import { BaseFilterItem, BaseFilterSection } from '@/shared/ui/BaseFilterSection';
import { Card } from '@/shared/ui/Card';
import { Flex } from '@/shared/ui/Flex';
import { Pagination } from '@/shared/ui/Pagination';
import { SearchInput } from '@/shared/ui/SearchInput';

import { useCollectionsFilter } from '../CollectionsFilterPanel/useCollectionsFilter';
import styles from './CollectionsPage.module.css';

interface CollectionsPageProps {
	collectionsResponse: GetCollectionsListResponse | null;
	specialization: Specialization;
	specializationsResponse: GetSpecializationsListResponse | null;
	locale: string;
}

export const CollectionsPage = ({
	collectionsResponse,
	specialization,
	specializationsResponse,
	locale,
}: CollectionsPageProps) => {
	const t = useTranslations(i18Namespace.collection);
	const { filter, handlers } = useCollectionsFilter();

	const collections = collectionsResponse?.data ?? [];
	const totalPages = collectionsResponse
		? Math.ceil(collectionsResponse.total / collectionsResponse.limit)
		: 0;

	const tariffItems: BaseFilterItem<boolean>[] = [
		{
			id: false,
			title: t(Collections.TARIFF_PAID),
			active: filter.isFree === false,
		},
		{
			id: true,
			title: t(Collections.TARIFF_FREE),
			active: filter.isFree === true,
		},
	];

	return (
		<Flex gap="24" align="start">
			<Card title={t(Collections.TITLE)} className={styles['collections-card']} withOutsideShadow>
				<Flex direction="column" gap="16">
					{collections.map((collection) => (
						<CollectionPreview
							key={collection.id}
							collection={collection}
							specialization={specialization.slug}
							locale={locale}
						/>
					))}
				</Flex>

				{totalPages > 1 && (
					<div className={styles.pagination}>
						<Pagination
							page={filter.page}
							totalPages={totalPages}
							onChangePage={handlers.onChangePage}
							onPrevPageClick={handlers.onPrevPageClick}
							onNextPageClick={handlers.onNextPageClick}
						/>
					</div>
				)}
			</Card>

			<Card className={styles['filters-card']} withOutsideShadow>
				<Flex direction="column" gap="24">
					<SearchInput
						placeholder={t(Collections.SEARCH_PLACEHOLDER)}
						currentValue={filter.search}
						onSearch={handlers.onSearch}
					/>
					<SpecializationsListField
						selectedSpecialization={specialization.id}
						initialData={specializationsResponse}
						onChangeSpecialization={handlers.onChangeSpecialization}
					/>
					<BaseFilterSection
						title={t(Collections.TARIFF_TITLE)}
						data={tariffItems}
						onClick={handlers.onChangeTariff}
					/>
				</Flex>
			</Card>
		</Flex>
	);
};
