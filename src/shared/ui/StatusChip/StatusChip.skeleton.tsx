import { Skeleton } from '@/shared/ui/Skeleton';

import type { StatusChipSize } from './StatusChip';

export const StatusChipSkeleton = ({ size = 'small' }: { size?: StatusChipSize }) => {
	const height = size === 'small' ? 20 : size === 'medium' ? 24 : 32;
	const borderRadius = size === 'large' || size === 'medium-rounded' ? 8 : 30;
	return <Skeleton width={80} height={height} borderRadius={borderRadius} />;
};
