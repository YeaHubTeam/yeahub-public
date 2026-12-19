import { notFound } from 'next/navigation';

import { setRequestLocale } from 'next-intl/server';

import { getCollectionsList } from '@/entities/collection';
import { getSpecializationBySlug, getSpecializations } from '@/entities/specialization';
import { CollectionsPage } from '@/pages/CollectionsPage';

export const dynamic = 'auto';

interface PageProps {
	params: Promise<{ locale: string; collectionSlug: string }>;
	searchParams: Promise<{
		page?: string;
		isFree?: string;
		titleOrDescriptionSearch: string;
	}>;
}

const CollectionSlugPage = async ({ params, searchParams }: PageProps) => {
	const { locale, collectionSlug } = await params;
	const { page, isFree, titleOrDescriptionSearch } = await searchParams;
	const parsedIsFree = isFree === 'true' ? true : isFree === 'false' ? false : undefined;
	setRequestLocale(locale);

	const specialization = await getSpecializationBySlug(collectionSlug).catch(() => null);
	if (!specialization) {
		notFound();
	}

	const [collectionResponse, specializationsResponse] = await Promise.all([
		getCollectionsList({
			page: Number(page) || 1,
			isFree: parsedIsFree,
			specializations: specialization.id,
			titleOrDescriptionSearch: titleOrDescriptionSearch,
		}).catch(() => null),
		getSpecializations({ limit: 100 }).catch(() => null),
	]);

	return (
		<CollectionsPage
			collectionsResponse={collectionResponse}
			specializationsResponse={specializationsResponse}
			specialization={specialization}
			locale={locale}
		/>
	);
};

export default CollectionSlugPage;
