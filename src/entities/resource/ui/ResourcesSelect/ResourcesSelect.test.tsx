import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { getResourceTypes } from '../../api/getResourceTypes';
import { ResourcesSelect } from './ResourcesSelect';

jest.mock('@/shared/config', () => ({}));
jest.mock('next-intl', () => ({
	useTranslations: () => Object.assign((key: string) => key, { has: () => false }),
}));
jest.mock('../../api/getResourceTypes', () => ({ getResourceTypes: jest.fn() }));
beforeEach(() => {
	jest
		.mocked(getResourceTypes)
		.mockReset()
		.mockResolvedValue([
			{ code: 'video', description: 'Video' },
			{ code: 'book', description: 'Book' },
		]);
});
test('supports controlled single selection and disabled', async () => {
	const onChange = jest.fn();
	const { rerender } = render(<ResourcesSelect value="video" onChange={onChange} />);
	await waitFor(() => expect(screen.getByTestId('dropdown-select')).toHaveTextContent('Video'));
	fireEvent.click(screen.getByTestId('dropdown-select'));
	fireEvent.click(screen.getByText('Book'));
	expect(onChange).toHaveBeenCalledWith('book');
	rerender(<ResourcesSelect value="video" onChange={onChange} disabled />);
	expect(screen.getByTestId('dropdown-select')).toHaveAttribute('aria-disabled', 'true');
});
test('multiple selection follows external updates', async () => {
	const onChange = jest.fn();
	const { rerender } = render(
		<ResourcesSelect value={['video']} onChange={onChange} hasMultiple />,
	);
	await screen.findByText('Video');
	rerender(<ResourcesSelect value={['book']} onChange={onChange} hasMultiple />);
	expect(screen.getByText('Book')).toBeInTheDocument();
	expect(screen.queryByText('Video')).not.toBeInTheDocument();
});

test('reports an error and does not change the selected type', async () => {
	jest.mocked(getResourceTypes).mockRejectedValueOnce(new Error('offline'));
	const onChange = jest.fn();
	render(<ResourcesSelect value="book" onChange={onChange} />);
	expect(await screen.findByRole('alert')).toHaveTextContent('selectors.resources.error');
	expect(onChange).not.toHaveBeenCalled();
});

test('deletes a selected type only when enabled', async () => {
	const onChange = jest.fn();
	const { rerender } = render(
		<ResourcesSelect value={['video', 'book']} onChange={onChange} hasMultiple />,
	);
	await screen.findByText('Video');
	fireEvent.click(screen.getAllByLabelText('delete')[0]);
	expect(onChange).toHaveBeenCalledWith(['book']);
	rerender(<ResourcesSelect value={['video', 'book']} onChange={onChange} hasMultiple disabled />);
	fireEvent.click(screen.getAllByLabelText('delete')[0]);
	expect(onChange).toHaveBeenCalledTimes(1);
});

test('forwards className and prefix in multiple mode', async () => {
	const { container } = render(
		<ResourcesSelect
			value={['video']}
			onChange={jest.fn()}
			hasMultiple
			className="resource-class"
			prefix={<span>resource prefix</span>}
		/>,
	);
	await screen.findByText('resource prefix');
	expect(container.querySelector('.resource-class')).toBeInTheDocument();
});
