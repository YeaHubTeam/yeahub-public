import type { JSX } from 'react';

import cn from 'classnames';

import { useRangeContext } from '../useRangeContext';
import styles from './RangeSteps.module.css';

export const RangeSteps = () => {
	const { step, sliderWidth, thumbWidth, min, max, maxValueIcon, minValueIcon } = useRangeContext();

	if (
		!step ||
		!Number.isFinite(step) ||
		!Number.isFinite(min) ||
		!Number.isFinite(max) ||
		step <= 0 ||
		max <= min
	)
		return null;
	const maxMarks = 101;
	const span = max - min;
	if (!Number.isFinite(span)) return null;
	const intervals = Math.floor(span / step + 1e-10);
	const count = Math.min(maxMarks, intervals + 1);
	const usableWidth = Math.max(0, sliderWidth - thumbWidth);
	const sampledSpan = Number.isFinite(intervals) ? Math.min(span, intervals * step) : span;
	const stepWidth = count > 1 ? (usableWidth * sampledSpan) / span / (count - 1) : 0;
	const steps: JSX.Element[] = Array.from({ length: count }, (_, index) => {
		const position = count > 1 ? index / (count - 1) : 0;
		const stepIndex = Number.isSafeInteger(intervals) ? Math.round(position * intervals) : null;
		const mark = stepIndex === null ? min + position * sampledSpan : min + stepIndex * step;
		const zeroTolerance =
			Number.EPSILON * Math.max(Math.abs(min), Math.abs(max), Math.abs(step)) * 4;
		const display = Math.abs(mark) <= zeroTolerance ? 0 : Number(mark.toPrecision(14));
		return (
			<div key={index} className={styles['step']}>
				<span className={styles['number']}>{display}</span>
				<div className={styles['dot']}></div>
			</div>
		);
	});

	return (
		<div
			className={cn(styles['steps'], {
				[styles['steps-scale']]: maxValueIcon || minValueIcon,
			})}
			style={{
				width: Math.max(0, sliderWidth - thumbWidth),
				gap: stepWidth,
				display: 'grid',
				gridTemplateColumns: `repeat(${count},0px)`,
			}}
		>
			{steps.map((Step) => Step)}
		</div>
	);
};
