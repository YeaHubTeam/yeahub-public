import { DetailedHTMLProps, ElementType, HTMLAttributes, PropsWithChildren } from 'react';

import classNames from 'classnames';

import styles from './Flex.module.css';

type FlexJustify = 'start' | 'center' | 'end' | 'between' | 'around';
type FlexAlign = 'start' | 'center' | 'end' | 'normal';
type FlexWrap = 'wrap' | 'nowrap';
type FlexDirection = 'row' | 'column' | 'row-reverse' | 'column-reverse';
type FlexGap =
	| '2'
	| '4'
	| '6'
	| '8'
	| '9'
	| '10'
	| '12'
	| '14'
	| '15'
	| '16'
	| '20'
	| '24'
	| '26'
	| '28'
	| '30'
	| '32'
	| '40'
	| '48'
	| '52'
	| '56'
	| '60'
	| '80'
	| '95'
	| '100'
	| '120';

const justifyClasses: Record<FlexJustify, string> = {
	around: styles['justify-around'],
	end: styles['justify-end'],
	between: styles['justify-between'],
	center: styles['justify-center'],
	start: styles['justify-start'],
};

const directionClasses: Record<FlexDirection, string> = {
	row: styles['direction-row'],
	column: styles['direction-column'],
	'row-reverse': styles['direction-row-reverse'],
	'column-reverse': styles['direction-column-reverse'],
};

const alignClasses: Record<FlexAlign, string> = {
	end: styles['align-end'],
	start: styles['align-start'],
	center: styles['align-center'],
	normal: styles['align-normal'],
};

const wrapClasses: Record<FlexWrap, string> = {
	wrap: styles['wrap'],
	nowrap: styles['nowrap'],
};

const gapClasses: Record<FlexGap, string> = {
	'2': styles.gap2,
	'4': styles.gap4,
	'6': styles.gap6,
	'8': styles.gap8,
	'9': styles.gap9,
	'10': styles.gap10,
	'12': styles.gap12,
	'14': styles.gap14,
	'15': styles.gap15,
	'16': styles.gap16,
	'20': styles.gap20,
	'24': styles.gap24,
	'26': styles.gap26,
	'28': styles.gap28,
	'30': styles.gap30,
	'32': styles.gap32,
	'40': styles.gap40,
	'48': styles.gap48,
	'52': styles.gap52,
	'56': styles.gap56,
	'60': styles.gap60,
	'95': styles.gap95,
	'80': styles.gap80,
	'100': styles.gap100,
	'120': styles.gap120,
};

const flexClasses: Record<number, string> = {
	1: styles.flex1,
};

type DivProps = DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
export interface FlexProps extends DivProps {
	className?: string;
	justify?: FlexJustify;
	align?: FlexAlign;
	wrap?: FlexWrap;
	direction?: FlexDirection;
	gap?: FlexGap;
	flex?: number;
	maxWidth?: boolean;
	maxHeight?: boolean;
	dataTestId?: string;
	componentType?: ElementType;
}

export const Flex = ({
	children,
	justify,
	align,
	wrap,
	direction,
	gap,
	flex,
	className = '',
	maxWidth,
	maxHeight,
	dataTestId = 'Flex',
	componentType = 'div',
	...otherProps
}: PropsWithChildren<FlexProps>) => {
	const Component = componentType;

	return (
		<Component
			className={classNames(
				styles.flex,
				justify && justifyClasses[justify],
				align && alignClasses[align],
				wrap && wrapClasses[wrap],
				direction && directionClasses[direction],
				gap && gapClasses[gap],
				flex && flexClasses[flex],
				maxWidth && styles['max-width'],
				maxHeight && styles['max-height'],
				className,
			)}
			{...otherProps}
			data-testid={dataTestId}
		>
			{children}
		</Component>
	);
};
