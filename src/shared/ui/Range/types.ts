export interface RangeProps {
	className?: string;
	'aria-label'?: string;
	'aria-labelledby'?: string;
	value: number;
	min: number;
	max: number;
	hasScale?: boolean;
	step?: number;
	onChange: (value: number) => void;
	minValueIcon?: React.ReactNode;
	maxValueIcon?: React.ReactNode;
	valueLabel?: React.ReactNode;
}
