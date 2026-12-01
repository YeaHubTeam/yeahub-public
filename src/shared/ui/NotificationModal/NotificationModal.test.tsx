import { render, screen } from '@testing-library/react';

import { NotificationModal } from './NotificationModal';

jest.mock('@/shared/ui/Modal', () => ({
	Modal: ({ isOpen, children }: { isOpen: boolean; children: React.ReactNode }) =>
		isOpen ? <div role="dialog">{children}</div> : null,
}));
jest.mock('next/image', () => {
	const MockImage = () => <span aria-hidden="true" />;
	return MockImage;
});
test('shows supplied title and message only while open', () => {
	const props = { notificationTitle: 'Title', notificationMessage: 'Message', onClose: jest.fn() };
	const { rerender } = render(<NotificationModal {...props} isOpen />);
	expect(screen.getByRole('dialog')).toHaveTextContent('Title');
	expect(screen.getByRole('dialog')).toHaveTextContent('Message');
	rerender(<NotificationModal {...props} isOpen={false} />);
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
