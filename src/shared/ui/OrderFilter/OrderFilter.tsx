'use client';

import { useTranslations } from 'next-intl';

import type { SortOrder } from '@/shared/libs/app';
import { type BaseFilterItem, BaseFilterSection } from '@/shared/ui/BaseFilterSection';

export interface OrderFilterProps {
	changeOrder: (order?: SortOrder) => void;
	selectedOrder?: string;
}
export const OrderFilter = ({ changeOrder, selectedOrder }: OrderFilterProps) => {
	const t = useTranslations('translation');
	const data: BaseFilterItem<SortOrder>[] = [
		{ id: 'ASC', title: t('sort.ascending'), active: selectedOrder === 'ASC' },
		{ id: 'DESC', title: t('sort.descending'), active: selectedOrder === 'DESC' },
	];
	return (
		<BaseFilterSection
			title={t('sort.title')}
			data={data}
			onClick={(order) => changeOrder(order === selectedOrder ? undefined : order)}
		/>
	);
};
