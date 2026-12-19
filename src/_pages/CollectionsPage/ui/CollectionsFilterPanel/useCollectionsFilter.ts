'use client';

import { useCallback, useMemo } from 'react';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { useLocale } from 'next-intl';

import { useDebounce } from '@/shared/libs';

export const useCollectionsFilter = () => {
	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const locale = useLocale();

	const searchParamsString = searchParams?.toString() ?? '';

	const filter = useMemo(() => {
		const isFreeParam = searchParams?.get('isFree');

		return {
			search: searchParams?.get('titleOrDescriptionSearch') ?? '',
			isFree: isFreeParam === 'true' ? true : isFreeParam === 'false' ? false : undefined,
			page: Number(searchParams?.get('page')) || 1,
		};
	}, [searchParams]);

	const setParam = useCallback(
		(key: string, value?: string) => {
			const params = new URLSearchParams(searchParamsString);

			if (!value) {
				params.delete(key);
			} else {
				params.set(key, value);
			}

			params.delete('page');

			router.replace(`${pathname}?${params.toString()}`, { scroll: false });
		},
		[pathname, router, searchParamsString],
	);

	const onChangeSearch = useCallback(
		(value: string) => setParam('titleOrDescriptionSearch', value.trim()),
		[setParam],
	);

	const debouncedSearch = useDebounce(onChangeSearch, 500);

	const onChangeTariff = useCallback(
		(id: boolean) => {
			setParam('isFree', filter.isFree === id ? undefined : String(id));
		},
		[filter.isFree, setParam],
	);

	const onChangeSpecialization = useCallback(
		(nextId?: number, slug?: string) => {
			if (!nextId || !slug) return;

			const params = new URLSearchParams(searchParamsString);
			params.delete('page');

			const query = params.toString();
			router.push(
				query ? `/${locale}/collections/${slug}?${query}` : `/${locale}/collections/${slug}`,
				{ scroll: false },
			);
		},
		[locale, router, searchParamsString],
	);

	const onChangePage = useCallback(
		(newPage: number) => {
			const params = new URLSearchParams(searchParamsString);

			if (newPage <= 1) {
				params.delete('page');
			} else {
				params.set('page', String(newPage));
			}

			router.replace(`${pathname}?${params.toString()}`, { scroll: true });
		},
		[pathname, router, searchParamsString],
	);

	const onPrevPageClick = useCallback(
		() => onChangePage(filter.page - 1),
		[filter.page, onChangePage],
	);
	const onNextPageClick = useCallback(
		() => onChangePage(filter.page + 1),
		[filter.page, onChangePage],
	);

	return {
		filter,
		handlers: {
			onSearch: debouncedSearch,
			onChangeTariff,
			onChangeSpecialization,
			onChangePage,
			onPrevPageClick,
			onNextPageClick,
		},
	};
};
