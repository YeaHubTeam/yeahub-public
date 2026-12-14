import { apiFetch } from '@/shared/api';

import { collectionApiUrls } from '../model/constants/collection';
import type {
	GetCollectionSlugsResponse,
	GetCollectionsListParamsRequest,
	GetCollectionsListResponse,
	GetCollectionsSlugsParamsRequest,
} from '../model/types/collection';

export async function getCollectionsList(params: GetCollectionsListParamsRequest) {
	return apiFetch<GetCollectionsListResponse>(collectionApiUrls.getCollectionsList, {
		searchParams: {
			...params,
			page: params.page ?? 1,
			limit: params.limit ?? 20,
		},
	});
}

export async function getCollectionSlugs(params?: GetCollectionsSlugsParamsRequest) {
	return apiFetch<GetCollectionSlugsResponse>(collectionApiUrls.getSlugs, {
		searchParams: {
			page: params?.page ?? 1,
			limit: params?.limit ?? 100,
			specializationSlug: params?.specializationSlug,
		},
	});
}
