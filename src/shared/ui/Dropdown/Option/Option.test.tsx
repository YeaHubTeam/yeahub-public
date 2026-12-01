import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';

import { Dropdown } from '../Dropdown/Dropdown';
import { Option } from './Option';

it('preserves mouse selection and option semantics', () => {
	const onClick = jest.fn();
	render(<Option value={1} label="Skill" onClick={onClick} isSelected className="custom" />);
	const option = screen.getByRole('option');
	fireEvent.click(option);
	expect(onClick).toHaveBeenCalledTimes(1);
	expect(option).toHaveAttribute('aria-selected', 'true');
	expect(option).toHaveClass('custom');
	expect(option).toHaveAttribute('tabindex', '0');
});
it.each(['Enter', ' '])('activates exactly once on %j and prevents its default action', (key) => {
	const onClick = jest.fn();
	render(<Option value={1} label="Skill" onClick={onClick} />);
	const option = screen.getByRole('option');
	option.focus();
	expect(option).toHaveFocus();
	expect(fireEvent.keyDown(option, { key })).toBe(false);
	fireEvent.keyPress(option, { key });
	fireEvent.keyUp(option, { key });
	expect(onClick).toHaveBeenCalledTimes(1);
});
it.each([
	{ key: 'Tab' },
	{ key: 'Tab', shiftKey: true },
	{ key: 'ArrowUp' },
	{ key: 'ArrowDown' },
	{ key: 'Escape' },
	{ key: 'a' },
	{ key: 'Delete' },
	{ key: 'Backspace' },
])('does not select on $key, shift=$shiftKey', (event) => {
	const onClick = jest.fn();
	render(<Option value={1} label="Skill" onClick={onClick} />);
	expect(fireEvent.keyDown(screen.getByRole('option'), event)).toBe(true);
	expect(onClick).not.toHaveBeenCalled();
});
it.each(['Enter', ' '])('ignores auto-repeat for %j without allowing scrolling', (key) => {
	const onClick = jest.fn();
	render(<Option value={1} label="Skill" onClick={onClick} />);
	const option = screen.getByRole('option');
	fireEvent.keyDown(option, { key });
	expect(fireEvent.keyDown(option, { key, repeat: true })).toBe(false);
	expect(onClick).toHaveBeenCalledTimes(1);
});
it('keeps disabled options inactive and outside the normal tab order', () => {
	const onClick = jest.fn();
	render(<Option value={1} label="Skill" onClick={onClick} disabled />);
	const option = screen.getByRole('option');
	for (const key of ['Enter', ' ', 'Tab', 'ArrowDown']) fireEvent.keyDown(option, { key });
	fireEvent.click(option);
	expect(onClick).not.toHaveBeenCalled();
	expect(option).toHaveAttribute('aria-disabled', 'true');
	expect(option).toHaveAttribute('tabindex', '-1');
});
it('permits activation without a callback without throwing', () => {
	render(<Option value={1} label="Skill" />);
	expect(() => fireEvent.keyDown(screen.getByRole('option'), { key: 'Enter' })).not.toThrow();
});
it.each(['Enter', ' '])(
	'integrates with Dropdown: Tab does not select, %j selects once and closes',
	(key) => {
		const onSelect = jest.fn();
		render(
			<Dropdown label="Choose" onSelect={onSelect}>
				<Option value={7} label="Skill" />
			</Dropdown>,
		);
		fireEvent.keyDown(screen.getByTestId('dropdown-select'), { key: 'Enter' });
		const option = screen.getByRole('option');
		option.focus();
		fireEvent.keyDown(option, { key: 'Tab' });
		expect(onSelect).not.toHaveBeenCalled();
		expect(screen.getByRole('listbox')).toBeInTheDocument();
		fireEvent.keyDown(option, { key });
		expect(onSelect).toHaveBeenCalledTimes(1);
		expect(onSelect).toHaveBeenCalledWith(7);
		expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
	},
);

it('selects a multiple checkbox only once and keeps disabled inactive', () => {
	const onSelect = jest.fn();
	const onChange = jest.fn();
	const { rerender } = render(
		<Option value="a" label="Alpha" multiple onClick={onSelect} onChange={onChange} />,
	);
	fireEvent.click(screen.getByRole('checkbox'));
	expect(onChange).toHaveBeenCalledTimes(1);
	expect(onSelect).not.toHaveBeenCalled();
	rerender(
		<Option value="a" label="Alpha" multiple disabled onClick={onSelect} onChange={onChange} />,
	);
	fireEvent.click(screen.getByRole('checkbox'));
	expect(onChange).toHaveBeenCalledTimes(1);
});
it('routes checkbox activation to selection when no separate change handler exists', () => {
	const onClick = jest.fn();
	render(<Option value="a" label="Alpha" multiple onClick={onClick} />);
	fireEvent.click(screen.getByRole('checkbox'));
	expect(onClick).toHaveBeenCalledTimes(1);
});

it('filters and clears a controlled dropdown input', () => {
	const onChangeValue = jest.fn(),
		onClear = jest.fn();
	const { container } = render(
		<Dropdown
			label="Choose"
			isInput
			inputValue="jav"
			onChangeValue={onChangeValue}
			onChangeFilterValue={onClear}
		>
			<Option value="java" label="Java" />
			<Option value="rust" label="Rust" />
		</Dropdown>,
	);
	fireEvent.click(screen.getByRole('textbox'));
	expect(screen.getByRole('option', { name: 'Java' })).toBeInTheDocument();
	expect(screen.queryByRole('option', { name: 'Rust' })).not.toBeInTheDocument();
	fireEvent.click(container.querySelector('.clear-button')!);
	expect(onChangeValue).toHaveBeenCalledWith('');
	expect(onClear).toHaveBeenCalledTimes(1);
});

it.each(['Enter', ' '])(
	'activates a multiple option once with %s and keeps one tab stop',
	(key) => {
		const change = jest.fn(),
			click = jest.fn();
		render(<Option value="a" label="Alpha" multiple onClick={click} onChange={change} />);
		const option = screen.getByRole('option');
		const checkbox = screen.getByRole('checkbox', { name: 'Alpha' });
		expect(option).toHaveAttribute('tabindex', '0');
		expect(checkbox).toHaveAttribute('tabindex', '-1');
		fireEvent.keyDown(option, { key });
		expect(change).toHaveBeenCalledTimes(1);
		expect(click).not.toHaveBeenCalled();
	},
);
it('does not activate a disabled multiple option', () => {
	const change = jest.fn();
	render(<Option value="a" label="Alpha" multiple disabled onChange={change} />);
	fireEvent.keyDown(screen.getByRole('option'), { key: 'Enter' });
	fireEvent.click(screen.getByRole('checkbox', { name: 'Alpha' }));
	expect(change).not.toHaveBeenCalled();
});

it('navigates enabled options with arrows and returns focus on Escape', () => {
	render(
		<Dropdown label="Choose">
			<Option value="a" label="Alpha" />
			<Option value="b" label="Beta" disabled />
			<Option value="c" label="Gamma" />
		</Dropdown>,
	);
	const select = screen.getByTestId('dropdown-select');
	select.focus();
	fireEvent.keyDown(select, { key: 'Enter' });
	fireEvent.keyDown(select, { key: 'ArrowDown' });
	expect(screen.getByRole('option', { name: 'Alpha' })).toHaveFocus();
	fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
	expect(screen.getByRole('option', { name: 'Gamma' })).toHaveFocus();
	fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
	expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
	expect(select).toHaveFocus();
});

it('closes on an outside click and preserves multiple selections', () => {
	const onSelect = jest.fn();
	render(
		<>
			<Dropdown label="Choose" multiple onSelect={onSelect}>
				<Option value="a" label="Alpha" />
				<Option value="b" label="Beta" />
			</Dropdown>
			<button>Outside</button>
		</>,
	);
	fireEvent.click(screen.getByTestId('dropdown-select'));
	fireEvent.click(screen.getByRole('option', { name: 'Alpha' }));
	fireEvent.click(screen.getByRole('option', { name: 'Beta' }));
	expect(onSelect.mock.calls).toEqual([['a'], ['b']]);
	expect(screen.getByRole('listbox')).toBeInTheDocument();
	fireEvent.mouseDown(screen.getByRole('button', { name: 'Outside' }));
	expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
});

it('opens and filters from the input, clears the value and keeps input focus', () => {
	const onChange = jest.fn();
	const onClear = jest.fn();
	const { container } = render(
		<Dropdown
			label="Choose"
			isInput
			inputValue="jav"
			onChangeValue={onChange}
			onChangeFilterValue={onClear}
		>
			<Option value="java" label="Java" />
			<Option value="rust" label="Rust" />
		</Dropdown>,
	);
	const input = screen.getByRole('textbox');
	input.focus();
	fireEvent.click(input);
	expect(screen.getByRole('option', { name: 'Java' })).toBeInTheDocument();
	expect(screen.queryByRole('option', { name: 'Rust' })).not.toBeInTheDocument();
	fireEvent.change(input, { target: { value: 'rust' } });
	expect(onChange).toHaveBeenCalledWith('rust');
	fireEvent.click(container.querySelector('.clear-button')!);
	expect(onChange).toHaveBeenLastCalledWith('');
	expect(onClear).toHaveBeenCalledTimes(1);
});
