import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { getTopics } from '../../api/getTopics';
import { TopicSelect } from './TopicSelect';

jest.mock('@/shared/config', () => ({}));
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('../../api/getTopics', () => ({ getTopics: jest.fn() }));

beforeEach(() => {
	jest
		.mocked(getTopics)
		.mockReset()
		.mockResolvedValue({
			data: [
				{ id: 1, title: 'Topic A' },
				{ id: 2, title: 'Topic B' },
			],
			limit: 100,
			page: 1,
			total: 2,
		});
});
test('loads by skill and preserves selected values when parent changes', async () => {
	const onChange = jest.fn();
	const { rerender } = render(<TopicSelect value={[1]} selectedSkills={[4]} onChange={onChange} />);
	await screen.findByText('Topic A');
	expect(getTopics).toHaveBeenCalledWith([4]);
	jest
		.mocked(getTopics)
		.mockResolvedValueOnce({ data: [{ id: 2, title: 'Topic B' }], limit: 100, page: 1, total: 1 });
	rerender(<TopicSelect value={[1]} selectedSkills={[5]} onChange={onChange} />);
	await waitFor(() => expect(getTopics).toHaveBeenCalledWith([5]));
	expect(onChange).not.toHaveBeenCalled();
	await screen.findByText('Topic A');
	rerender(<TopicSelect value={[2]} selectedSkills={[5]} onChange={onChange} />);
	expect(screen.getByText('Topic B')).toBeInTheDocument();
});
test('single selection emits array and requests no data without skills', async () => {
	const onChange = jest.fn();
	const { rerender } = render(<TopicSelect value={1} onChange={onChange} hasMultiple={false} />);
	expect(getTopics).not.toHaveBeenCalled();
	rerender(<TopicSelect value={1} onChange={onChange} hasMultiple={false} selectedSkills={[4]} />);
	await waitFor(() => expect(screen.getByTestId('dropdown-select')).toHaveTextContent('Topic A'));
	fireEvent.click(screen.getByTestId('dropdown-select'));
	fireEvent.click(screen.getByText('Topic B'));
	expect(onChange).toHaveBeenCalledWith([2]);
});

test('reports errors without clearing the selection', async () => {
	jest.mocked(getTopics).mockRejectedValueOnce(new Error('offline'));
	const onChange = jest.fn();
	render(<TopicSelect value={[1]} selectedSkills={[4]} onChange={onChange} />);
	expect(await screen.findByRole('alert')).toHaveTextContent('selectors.topic.error');
	expect(onChange).not.toHaveBeenCalled();
});

test('forwards className and prefix in single mode', async () => {
	const { container } = render(
		<TopicSelect
			value={1}
			onChange={jest.fn()}
			selectedSkills={[4]}
			hasMultiple={false}
			className="topic-class"
			prefix={<span>topic prefix</span>}
		/>,
	);
	await screen.findByText('topic prefix');
	expect(container.querySelector('.topic-class')).toBeInTheDocument();
});
