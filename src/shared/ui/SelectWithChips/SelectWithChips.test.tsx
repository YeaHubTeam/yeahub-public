import { useState } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';

import { SelectWithChips } from './SelectWithChips';

jest.mock('@/shared/config', () => ({}));
const options = [{ value: '1', label: 'Alpha' }];

test('default behavior preserves selection, deletion and disabled controls', () => {
	const remove = jest.fn();
	const { rerender } = render(
		<SelectWithChips
			options={options}
			selectedItems={['1']}
			itemsDictionary={{ 1: { id: '1', title: 'Alpha' } }}
			handleDeleteItem={() => remove}
			onChange={jest.fn()}
		/>,
	);
	expect(screen.getByText('Alpha')).toBeInTheDocument();
	fireEvent.click(screen.getByLabelText('delete'));
	expect(remove).toHaveBeenCalledTimes(1);
	rerender(
		<SelectWithChips
			options={options}
			selectedItems={['1']}
			itemsDictionary={{ 1: { id: '1', title: 'Alpha' } }}
			handleDeleteItem={() => remove}
			onChange={jest.fn()}
			disabled
		/>,
	);
	fireEvent.click(screen.getByLabelText('delete'));
	expect(remove).toHaveBeenCalledTimes(1);
});

test('controlled input and opt-out of local filtering preserve server matches', () => {
	const Example = ({ filterOptions }: { filterOptions?: boolean }) => {
		const [value, setValue] = useState('');
		return (
			<SelectWithChips
				options={options}
				selectedItems={[]}
				handleDeleteItem={() => () => {}}
				onChange={jest.fn()}
				isInput
				inputValue={value}
				onChangeValue={setValue}
				filterOptions={filterOptions}
			/>
		);
	};
	const { rerender } = render(<Example />);
	fireEvent.click(screen.getByTestId('dropdown-select'));
	fireEvent.change(screen.getByRole('textbox'), { target: { value: 'legal-name' } });
	expect(screen.getByRole('textbox')).toHaveValue('legal-name');
	expect(screen.queryByRole('option', { name: 'Alpha' })).not.toBeInTheDocument();
	rerender(<Example filterOptions={false} />);
	expect(screen.getByRole('option', { name: 'Alpha' })).toBeInTheDocument();
});
