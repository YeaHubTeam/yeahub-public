import { CardSkeleton } from '@/shared/ui/Card';
import { Flex } from '@/shared/ui/Flex';
import { PieChartSkeleton } from '@/shared/ui/charts';

import { PercentsInfoPieProps } from './PercentsInfoPie';
import styles from './PercentsInfoPie.module.css';

export const PercentsInfoPieSkeleton = ({
	className,
	attemptStatsLength,
}: Partial<PercentsInfoPieProps> & { attemptStatsLength: number }) => {
	return (
		<CardSkeleton className={className} isTitleCenter title="title">
			<Flex justify="center" align="center" gap="48" className={styles.wrapper}>
				<PieChartSkeleton attemptStatsLength={attemptStatsLength} />
			</Flex>
		</CardSkeleton>
	);
};
