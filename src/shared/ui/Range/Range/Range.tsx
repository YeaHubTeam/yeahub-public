'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';

import cn from 'classnames';

import { RangeLabel } from '../RangeLabel/RangeLabel';
import { RangeSteps } from '../RangeSteps/RangeSteps';
import { RangeUnits } from '../RangeUnits/RangeUnits';
import { RangeValue } from '../RangeValue/RangeValue';
import { RangeContext } from '../rangeContext';
import { RangeProps } from '../types';
import styles from './Range.module.css';

const thumbWidth = 22;

export const Range = (props: RangeProps) => {
	const {
		className,
		min = 0,
		max = 100,
		onChange,
		step,
		value,
		hasScale,
		maxValueIcon,
		minValueIcon,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledBy,
	} = props;

	const [sliderWidth, setSliderWidth] = useState(0);
	const [isDraggable, setIsDraggable] = useState(false);

	const trackRef = useRef<HTMLDivElement | null>(null);
	const minInputRef = useRef<HTMLInputElement | null>(null);
	const wrapperRef = useRef<HTMLDivElement>(null);
	const labelRef = useRef<HTMLDivElement>(null);

	const getPercentage = useCallback(
		(value: number) => {
			return Number.isFinite(value) && Number.isFinite(min) && Number.isFinite(max) && max > min
				? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))
				: 0;
		},
		[min, max],
	);

	const getLabelPosition = useCallback(
		(value: number) => {
			if (!labelRef.current) return;
			labelRef.current.style.left = `${getPercentage(value)}%`;
		},
		[getPercentage],
	);

	useEffect(() => {
		const setWidth = () => {
			setSliderWidth(wrapperRef.current?.clientWidth || 0);
		};

		setWidth();
		const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(setWidth);
		if (wrapperRef.current) observer?.observe(wrapperRef.current);
		window.addEventListener('resize', setWidth);
		return () => {
			observer?.disconnect();
			window.removeEventListener('resize', setWidth);
		};
	}, []);

	useEffect(() => {
		getLabelPosition(value);
	}, [value, getLabelPosition]);

	const handleInput = (e: FormEvent<HTMLInputElement>) => {
		setIsDraggable(true);
		getLabelPosition(+e.currentTarget.value);
	};

	const handleBlur = () => {
		setIsDraggable(false);
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (!onChange) return;
		onChange(+e.target.value);
	};

	return (
		<RangeContext.Provider value={{ ...props, thumbWidth, sliderWidth, isDraggable }}>
			<div className={cn(styles['range'], className)}>
				{hasScale && <RangeSteps />}
				<RangeUnits />
				<div className={styles['container']}>
					<RangeValue icon={minValueIcon} value={min} />
					<div ref={wrapperRef} className={styles['wrapper']}>
						<div
							ref={trackRef}
							className={cn(styles['track'])}
							style={{ width: `${getPercentage(value)}%` }}
						></div>
						<input
							className={styles['slider']}
							aria-label={ariaLabel}
							aria-labelledby={ariaLabelledBy}
							max={max}
							min={min}
							name="min"
							onChange={handleChange}
							ref={minInputRef}
							step={step !== undefined && Number.isFinite(step) && step > 0 ? step : undefined}
							type="range"
							value={value}
							onInput={handleInput}
							onBlur={handleBlur}
						/>
						<RangeLabel ref={labelRef} />
					</div>
					<RangeValue icon={maxValueIcon} value={max} />
				</div>
			</div>
		</RangeContext.Provider>
	);
};
