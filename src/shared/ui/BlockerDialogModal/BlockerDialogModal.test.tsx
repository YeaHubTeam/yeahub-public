import { fireEvent, render, screen } from '@testing-library/react';

import { BlockerDialog } from './BlockerDialogModal';

jest.mock('next-intl', () => ({
	useTranslations: () =>
		Object.assign((key: string) => `translated:${key}`, {
			has: (key: string) => key === 'known.key',
		}),
}));
jest.mock('@/shared/ui/Modal', () => ({
	Modal: ({
		children,
		buttonPrimaryClick,
		buttonOutlineClick,
	}: {
		children: React.ReactNode;
		buttonPrimaryClick: () => void;
		buttonOutlineClick: () => void;
	}) => (
		<>
			{children}
			<button onClick={buttonPrimaryClick}>confirm</button>
			<button onClick={buttonOutlineClick}>cancel</button>
		</>
	),
}));
test('supports translated keys, literal messages and distinct callbacks', () => {
	const ok = jest.fn(),
		cancel = jest.fn();
	const { rerender } = render(
		<BlockerDialog isOpen onClose={jest.fn()} onOk={ok} onCancel={cancel} message="known.key" />,
	);
	expect(screen.getByText('translated:known.key')).toBeInTheDocument();
	fireEvent.click(screen.getByText('cancel'));
	expect(cancel).toHaveBeenCalledTimes(1);
	expect(ok).not.toHaveBeenCalled();
	rerender(
		<BlockerDialog isOpen onClose={jest.fn()} onOk={ok} onCancel={cancel} message="Literal" />,
	);
	expect(screen.getByText('Literal')).toBeInTheDocument();
	fireEvent.click(screen.getByText('confirm'));
	expect(ok).toHaveBeenCalledTimes(1);
});
