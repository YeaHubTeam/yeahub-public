import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Controller, useForm } from 'react-hook-form';

import { getSkills } from '../../api/getSkills';
import { SkillSelect } from './SkillSelect';

jest.mock('@/shared/config', () => ({}));
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('../../api/getSkills', () => ({ getSkills: jest.fn() }));
const skill = (id: number, title: string) => ({ id, title, description: '', specializations: [] });

beforeEach(() => {
	jest.mocked(getSkills).mockReset();
	jest.mocked(getSkills).mockResolvedValue({
		data: [skill(1, 'Alpha'), skill(2, 'Beta')],
		page: 1,
		limit: 100,
		total: 2,
	});
});

test('requires specialization by default, then fetches using selected parent and supports single choice', async () => {
	const onChange = jest.fn();
	const { rerender } = render(<SkillSelect value={1} onChange={onChange} hasMultiple={false} />);
	expect(getSkills).not.toHaveBeenCalled();
	rerender(
		<SkillSelect value={1} onChange={onChange} hasMultiple={false} selectedSpecializations={[4]} />,
	);
	await waitFor(() => expect(screen.getByTestId('dropdown-select')).toHaveTextContent('Alpha'));
	expect(getSkills).toHaveBeenCalledWith({ limit: 100, specializations: [4] });
	fireEvent.click(screen.getByTestId('dropdown-select'));
	fireEvent.click(screen.getByText('Beta'));
	expect(onChange).toHaveBeenCalledWith([2]);
});

test('multiple chips follow external value and unavailable ids are filtered after loading', async () => {
	const onChange = jest.fn();
	const { rerender } = render(
		<SkillSelect value={[1, 3]} onChange={onChange} withSpecialization={false} />,
	);
	await screen.findByText('Alpha');
	expect(onChange).toHaveBeenCalledWith([1]);
	rerender(<SkillSelect value={[2]} onChange={onChange} withSpecialization={false} />);
	expect(screen.getByText('Beta')).toBeInTheDocument();
	expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
});

test('preserveValueWhenOptionsEmpty avoids pruning and errors are reported', async () => {
	const onChange = jest.fn();
	jest.mocked(getSkills).mockResolvedValueOnce({ data: [], page: 1, limit: 100, total: 0 });
	const { unmount } = render(
		<SkillSelect
			value={[3]}
			onChange={onChange}
			withSpecialization={false}
			preserveValueWhenOptionsEmpty
		/>,
	);
	await waitFor(() => expect(getSkills).toHaveBeenCalled());
	expect(onChange).not.toHaveBeenCalled();
	unmount();
	jest.mocked(getSkills).mockRejectedValueOnce(new Error('offline'));
	render(<SkillSelect value={[]} onChange={onChange} withSpecialization={false} />);
	expect(await screen.findByRole('alert')).toHaveTextContent('select.error');
});

test('works with React Hook Form controller', async () => {
	const Form = () => {
		const { control, watch } = useForm<{ skills: number[] }>({ defaultValues: { skills: [1] } });
		return (
			<>
				<Controller
					name="skills"
					control={control}
					render={({ field }) => (
						<SkillSelect value={field.value} onChange={field.onChange} withSpecialization={false} />
					)}
				/>
				<output aria-label="form-value">{JSON.stringify(watch('skills'))}</output>
			</>
		);
	};
	render(<Form />);
	await screen.findByText('Alpha');
	fireEvent.click(screen.getByTestId('dropdown-select'));
	fireEvent.click(screen.getByText('Beta'));
	expect(screen.getByLabelText('form-value')).toHaveTextContent('[1,2]');
});

test('ignores a stale response after specialization changes', async () => {
	let resolveOld!: (value: Awaited<ReturnType<typeof getSkills>>) => void;
	jest
		.mocked(getSkills)
		.mockReset()
		.mockImplementationOnce(
			() =>
				new Promise((resolve) => {
					resolveOld = resolve;
				}),
		)
		.mockResolvedValueOnce({ data: [skill(2, 'Beta')], page: 1, limit: 100, total: 1 });
	const onChange = jest.fn();
	const { rerender } = render(
		<SkillSelect value={[]} onChange={onChange} selectedSpecializations={[4]} />,
	);
	rerender(<SkillSelect value={[]} onChange={onChange} selectedSpecializations={[5]} />);
	await waitFor(() => expect(getSkills).toHaveBeenCalledTimes(2));
	await act(async () => {
		resolveOld({ data: [skill(1, 'Old')], page: 1, limit: 100, total: 1 });
		await Promise.resolve();
	});
	fireEvent.click(screen.getByTestId('dropdown-select'));
	expect(await screen.findByText('Beta')).toBeInTheDocument();
	expect(screen.queryByText('Old')).not.toBeInTheDocument();
});

test('partial pages and disabled state never prune selected values', async () => {
	const onChange = jest.fn();
	jest
		.mocked(getSkills)
		.mockResolvedValueOnce({ data: [skill(1, 'Alpha')], page: 1, limit: 100, total: 101 });
	const { unmount } = render(
		<SkillSelect value={[1, 200]} onChange={onChange} withSpecialization={false} />,
	);
	await screen.findByText('Alpha');
	expect(screen.getByText('200')).toBeInTheDocument();
	expect(onChange).not.toHaveBeenCalled();
	unmount();
	jest
		.mocked(getSkills)
		.mockResolvedValueOnce({ data: [skill(1, 'Alpha')], page: 1, limit: 100, total: 1 });
	render(<SkillSelect value={[1, 200]} onChange={onChange} withSpecialization={false} disabled />);
	await screen.findByText('Alpha');
	expect(onChange).not.toHaveBeenCalled();
});

test('forwards className and prefix in multiple mode', async () => {
	const { container } = render(
		<SkillSelect
			value={[]}
			onChange={jest.fn()}
			withSpecialization={false}
			className="subject-class"
			prefix={<span>subject prefix</span>}
		/>,
	);
	await screen.findByText('subject prefix');
	expect(container.querySelector('.subject-class')).toBeInTheDocument();
});

test('does not prune when disabled before a complete response resolves', async () => {
	let resolve!: (value: Awaited<ReturnType<typeof getSkills>>) => void;
	jest
		.mocked(getSkills)
		.mockReset()
		.mockImplementationOnce(
			() =>
				new Promise((done) => {
					resolve = done;
				}),
		);
	const onChange = jest.fn();
	const { rerender } = render(
		<SkillSelect value={[1, 200]} onChange={onChange} withSpecialization={false} />,
	);
	rerender(
		<SkillSelect value={[1, 200]} onChange={onChange} withSpecialization={false} disabled />,
	);
	await act(async () => {
		resolve({ data: [skill(1, 'Alpha')], page: 1, limit: 100, total: 1 });
		await Promise.resolve();
	});
	expect(onChange).not.toHaveBeenCalled();
});
