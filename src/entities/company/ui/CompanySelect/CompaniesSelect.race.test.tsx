import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { getCompanies } from '../../api/getCompanies';
import type { GetCompaniesResponse } from '../../model/types/company';
import { CompaniesSelect } from './CompaniesSelect';

jest.mock('@/shared/config', () => ({
	i18Namespace: { company: 'company' },
	Companies: { SELECT_CHOOSE: 'choose', SELECT_SELECTED: 'selected' },
}));
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('../../api/getCompanies', () => ({ getCompanies: jest.fn() }));
const result = (id: string, title: string): GetCompaniesResponse => ({
	data: [{ id, title }],
	page: 1,
	limit: 100,
	total: 1,
});

test.each([false, true])(
	'a stale response cannot replace latest results (multiple=%s)',
	async (multiple) => {
		jest.useFakeTimers();
		let resolveOld!: (value: GetCompaniesResponse) => void;
		let resolveNew!: (value: GetCompaniesResponse) => void;
		jest
			.mocked(getCompanies)
			.mockReset()
			.mockImplementationOnce(
				() =>
					new Promise((resolve) => {
						resolveOld = resolve;
					}),
			)
			.mockImplementationOnce(
				() =>
					new Promise((resolve) => {
						resolveNew = resolve;
					}),
			);
		try {
			render(
				<CompaniesSelect
					value={multiple ? [] : undefined}
					onChange={jest.fn()}
					serverSearch
					hasMultiple={multiple}
				/>,
			);
			fireEvent.click(screen.getByTestId('dropdown-select'));
			fireEvent.change(screen.getByRole('textbox'), { target: { value: 'legal match' } });
			act(() => {
				jest.advanceTimersByTime(300);
			});
			expect(getCompanies).toHaveBeenLastCalledWith({
				limit: 100,
				titleOrLegalNameOrDescriptionSearch: 'legal match',
			});
			await act(async () => {
				resolveNew(result('new', 'New Company'));
				await Promise.resolve();
			});
			expect(screen.getByRole('option', { name: 'New Company' })).toBeInTheDocument();
			await act(async () => {
				resolveOld(result('old', 'Old Company'));
				await Promise.resolve();
			});
			await waitFor(() =>
				expect(screen.getByRole('option', { name: 'New Company' })).toBeInTheDocument(),
			);
			expect(screen.queryByRole('option', { name: 'Old Company' })).not.toBeInTheDocument();
		} finally {
			jest.useRealTimers();
		}
	},
);
