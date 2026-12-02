'use client';

import { useTranslations } from 'next-intl';

import { i18Namespace } from '@/shared/config';
import { useScreenSize } from '@/shared/libs';
import { Flex } from '@/shared/ui/Flex';
import { Text } from '@/shared/ui/Text';

import { PieSegmentItem } from '../PieSegmentItem/PieSegmentItem';
import { PieSegment } from '../types';
import { calculateArcLength } from '../utils';
import styles from './PieSegmentList.module.css';

interface PieSegmentListProps {
	segments: PieSegment[];
	totalAttempt: number;
}

export const PieSegmentList = ({ segments, totalAttempt }: PieSegmentListProps) => {
	const t = useTranslations(i18Namespace.translation);
	const { isMobileS } = useScreenSize();
	const strokeWidth = 10;
	const gapAngle = 10;
	const innerContainerSize = 307;
	const radius = innerContainerSize / 2 - strokeWidth * 2;
	const segmentRadius = radius * 1.1;
	const circumference = 2 * Math.PI * segmentRadius;
	const visibleSegments = segments.filter((segment) => segment.percentage > 0);
	const effectiveGapAngle = visibleSegments.length
		? Math.min(gapAngle, 180 / visibleSegments.length)
		: 0;
	const totalGapAngle = effectiveGapAngle * visibleSegments.length;
	const availableAngle = 360 - totalGapAngle;

	return (
		<Flex direction="column" align="center" justify="center">
			<div className={styles['inner-circle-container']}>
				<svg
					className={styles['pie-chart-svg']}
					width={innerContainerSize}
					height={innerContainerSize}
					viewBox={`0 0 ${innerContainerSize} ${innerContainerSize}`}
				>
					<circle
						r={radius}
						fill="#ffe7ae"
						cx={innerContainerSize / 2}
						cy={innerContainerSize / 2}
						className={styles['pie-chart-segment']}
					/>
					<circle
						r={radius * 0.8}
						fill="#FFFAEC"
						cx={innerContainerSize / 2}
						cy={innerContainerSize / 2}
						className={styles['pie-chart-segment']}
					/>
					{visibleSegments.map((segment, index) => {
						const gapLength = (effectiveGapAngle / 360) * circumference;
						const startPosition = visibleSegments.slice(0, index).reduce((acc, segment) => {
							const prevAdjustedAngle = segment.percentage * availableAngle;
							const prevArcLength = calculateArcLength(prevAdjustedAngle, circumference);
							return acc + prevArcLength + gapLength;
						}, 0);

						return (
							<PieSegmentItem
								startPosition={startPosition}
								key={index}
								cx={innerContainerSize / 2}
								cy={innerContainerSize / 2}
								r={segmentRadius}
								segment={segment}
								stroke={segment.itemStyle?.color}
								strokeWidth={strokeWidth}
								circumference={circumference}
								availableAngle={availableAngle}
							/>
						);
					})}
				</svg>
				<Text
					className={styles['pie-chart-label']}
					color="black-700"
					variant={isMobileS ? 'body2-strong' : 'body4'}
				>
					{t('total.questions')}
					<br />
					{totalAttempt}
				</Text>
			</div>
		</Flex>
	);
};
