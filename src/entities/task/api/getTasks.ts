import { ApiRequestOptions, apiFetch } from '@/shared/api';

import { taskApiUrls } from '../model/constants/task';
import { GetTasksListParams, GetTasksListResponse } from '../model/types/task';

export async function getTasksList(params: GetTasksListParams) {
	const { langIds, page, ...rest } = params;

	const searchParams: ApiRequestOptions['searchParams'] = {
		...rest,
		page: page ?? 1,
	};

	if (langIds?.length) {
		searchParams.langIds = langIds.join(',');
	}

	return apiFetch<GetTasksListResponse>(taskApiUrls.getTasksList, { searchParams });
}
