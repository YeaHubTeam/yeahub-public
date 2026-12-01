import { createElement } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';

import { ImageWithWrapper } from './ImageWithWrapper';

jest.mock('next/image', () => {
	const ImageMock = (props: React.ImgHTMLAttributes<HTMLImageElement>) =>
		createElement('img', { alt: '', ...props });
	return ImageMock;
});

test('shows fallback and recovers when src changes', () => {
	const { rerender } = render(<ImageWithWrapper src={null} />);
	expect(screen.getByTestId('ImageWithWrapper_Empty')).toBeInTheDocument();
	rerender(<ImageWithWrapper src="/one.png" alt="Preview" />);
	fireEvent.error(screen.getByRole('img', { name: 'Preview' }));
	expect(screen.getByTestId('ImageWithWrapper_Error')).toBeInTheDocument();
	rerender(<ImageWithWrapper src="/two.png" alt="Preview" />);
	expect(screen.getByRole('img', { name: 'Preview' })).toHaveAttribute('src', '/two.png');
});

test('keeps the default wrapper and provides opt-in compact sizing', () => {
	const { container, rerender } = render(<ImageWithWrapper />);
	expect(container.firstElementChild).not.toHaveClass('compact');
	rerender(<ImageWithWrapper variant="compact" />);
	expect(container.firstElementChild).toHaveClass('compact');
});
