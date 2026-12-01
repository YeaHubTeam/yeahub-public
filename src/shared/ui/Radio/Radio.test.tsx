import { createRef } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';

import { Radio } from './Radio';

it('forwards refs, groups radios and handles native change', () => {
	const onChange = jest.fn(),
		labelRef = createRef<HTMLLabelElement>(),
		inputRef = createRef<HTMLInputElement>();
	render(
		<>
			<Radio
				label="A"
				checked={false}
				onChange={onChange}
				inputRef={inputRef}
				ref={labelRef}
				inputProps={{ name: 'group', value: 'a' }}
			/>
			<Radio label="B" checked onChange={onChange} inputProps={{ name: 'group', value: 'b' }} />
		</>,
	);
	expect(labelRef.current?.tagName).toBe('LABEL');
	expect(inputRef.current).toHaveAttribute('name', 'group');
	fireEvent.click(screen.getByRole('radio', { name: 'A' }));
	expect(onChange).toHaveBeenCalledTimes(1);
	expect(screen.getByRole('radio', { name: 'B' })).toBeChecked();
});
it('applies disabled checked style and ignores clicks', () => {
	const onChange = jest.fn();
	render(<Radio label="Disabled" checked disabled onChange={onChange} />);
	const radio = screen.getByRole('radio');
	expect(radio).toBeDisabled();
	expect(radio).toHaveClass('checked-disabled');
	fireEvent.click(radio);
	expect(onChange).not.toHaveBeenCalled();
});
