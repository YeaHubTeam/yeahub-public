'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';

import { Text } from '@/shared/ui/Text';
import { Tooltip } from '@/shared/ui/Tooltip';

export interface TableCellWithTooltipProps {
	children: ReactNode;
	title: ReactNode;
	className?: string;
}
export const TableCellWithTooltip = ({ children, title, className }: TableCellWithTooltipProps) => {
	const ref = useRef<HTMLParagraphElement>(null);
	const [truncated, setTruncated] = useState(false);
	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		const measure = () =>
			setTruncated(
				element.scrollHeight > element.clientHeight || element.scrollWidth > element.clientWidth,
			);
		measure();
		const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
		resize?.observe(element);
		const mutation = typeof MutationObserver === 'undefined' ? null : new MutationObserver(measure);
		mutation?.observe(element, { childList: true, characterData: true, subtree: true });
		window.addEventListener('resize', measure);
		return () => {
			resize?.disconnect();
			mutation?.disconnect();
			window.removeEventListener('resize', measure);
		};
	}, [children]);
	return (
		<Tooltip shouldShowTooltip={truncated} title={title}>
			<div tabIndex={0}>
				<Text ref={ref} variant="body3-accent" className={className} maxRows={2}>
					{children}
				</Text>
			</div>
		</Tooltip>
	);
};
