'use client';

import { type JSX, forwardRef, useState } from 'react';

import classnames from 'classnames';

import styles from './TextArea.module.css';
import { textAreaClassName } from './constants';
import { TextAreaProps } from './types';

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
	(
		{
			className,
			state = 'default',
			isReadonly,
			disabled,
			limit,
			value,
			onChange,
			defaultValue,
			...otherProps
		},
		ref,
	): JSX.Element => {
		const [uncontrolledValue, setUncontrolledValue] = useState(String(defaultValue ?? ''));
		const valueLength = String(value ?? uncontrolledValue).length;

		return (
			<div className={styles.wrapper}>
				<textarea
					ref={ref}
					maxLength={limit}
					className={classnames(styles[textAreaClassName], className, {
						[styles[`${textAreaClassName}-error`]]: state === 'error',
						[styles[`${textAreaClassName}-valid`]]: state === 'valid',
					})}
					value={value}
					defaultValue={defaultValue}
					onChange={(event) => {
						if (value === undefined) setUncontrolledValue(event.currentTarget.value);
						onChange?.(event);
					}}
					disabled={isReadonly || disabled}
					{...otherProps}
				/>

				{limit && (
					<div className={styles.counter}>
						{valueLength}/{limit}
					</div>
				)}
			</div>
		);
	},
);

TextArea.displayName = 'TextArea';
