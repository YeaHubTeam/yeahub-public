'use client';

import { IconButtonSkeleton } from '@/shared/ui/IconButton';

export const FiltersDrawerSkeleton = () => {
	return (
		<div role="status" aria-label="Loading filters">
			<IconButtonSkeleton form="square" size="medium" variant="tertiary" />
		</div>
	);
};
