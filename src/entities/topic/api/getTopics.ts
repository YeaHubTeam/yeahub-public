import { apiFetch } from '@/shared/api';
import type { Response } from '@/shared/libs';

export type TopicOption = { id: number; title: string; imageSrc?: string | null };
export const getTopics = (skillIds: number[]) =>
	apiFetch<Response<TopicOption[]>>('topics', {
		searchParams: { limit: 100, skillIds: skillIds.join(',') },
	});
