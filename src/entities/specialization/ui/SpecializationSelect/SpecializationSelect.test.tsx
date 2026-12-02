import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { getSpecializations } from '../../api/getSpecializations';
import { SpecializationSelect } from './SpecializationSelect';

jest.mock('@/shared/config', () => ({
	i18Namespace: { specialization: 'specialization' },
	Specializations: { SELECT_CHOOSE: 'choose', SELECT_EMPTY: 'empty', SELECT_SELECTED: 'selected' },
}));
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('../../api/getSpecializations', () => ({ getSpecializations: jest.fn() }));

beforeEach(() => {
	jest.mocked(getSpecializations).mockResolvedValue({
		data: [
			{ id: 1, title: 'Alpha', slug: 'alpha', description: '' },
			{ id: 2, title: 'Beta', slug: 'beta', description: '' },
		],
		page: 1,
		limit: 100,
		total: 2,
	});
});

test('multiple selection follows external value and controlled override', async () => {
	const onChange = jest.fn();
	const { rerender } = render(
		<SpecializationSelect
			value={[1]}
			selectedSpecializationItems={[1]}
			onChange={onChange}
			hasMultiple
		/>,
	);
	await screen.findByText('Alpha');
	rerender(
		<SpecializationSelect
			value={[2]}
			selectedSpecializationItems={[2]}
			onChange={onChange}
			hasMultiple
		/>,
	);
	expect(screen.getByText('Beta')).toBeInTheDocument();
	expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
	rerender(
		<SpecializationSelect
			value={[1]}
			selectedSpecializationItems={[1]}
			onChange={onChange}
			hasMultiple
		/>,
	);
	expect(screen.getByText('Alpha')).toBeInTheDocument();
	rerender(
		<SpecializationSelect
			value={[2]}
			selectedSpecializationItems={[1]}
			onChange={onChange}
			hasMultiple
		/>,
	);
	expect(screen.getByText('Alpha')).toBeInTheDocument();
	expect(screen.queryByText('Beta')).not.toBeInTheDocument();
});

test('single selection preserves Next numeric callback and disabled state', async () => {
	const onChange = jest.fn();
	const { rerender } = render(<SpecializationSelect value={1} onChange={onChange} />);
	await waitFor(() => expect(screen.getByTestId('dropdown-select')).toHaveTextContent('Alpha'));
	fireEvent.click(screen.getByTestId('dropdown-select'));
	fireEvent.click(screen.getByText('Beta'));
	expect(onChange).toHaveBeenCalledWith(2);
	rerender(<SpecializationSelect value={1} onChange={onChange} disabled />);
	expect(screen.getByTestId('dropdown-select')).toHaveAttribute('aria-disabled', 'true');
});

test('shows a loading failure without an unhandled rejection', async () => {
	jest.mocked(getSpecializations).mockRejectedValueOnce(new Error('offline'));
	render(<SpecializationSelect value={1} onChange={jest.fn()} />);
	expect(await screen.findByRole('alert')).toHaveTextContent('select.error');
});
