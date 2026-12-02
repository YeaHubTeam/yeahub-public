import { fireEvent, render, screen } from '@testing-library/react';

import { ToggleShowAllButton } from './ToggleShowAllButton';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
test('retains the prefix and exposes expansion state on a button', () => {
	const onToggle = jest.fn();
	const { rerender } = render(
		<ToggleShowAllButton isToggled={false} onToggle={onToggle} icon={<span>prefix</span>} />,
	);
	const button = screen.getByRole('button');
	expect(button).toHaveAttribute('type', 'button');
	expect(button).toHaveAttribute('aria-expanded', 'false');
	expect(button).toHaveTextContent('prefix');
	fireEvent.click(button);
	expect(onToggle).toHaveBeenCalledTimes(1);
	rerender(<ToggleShowAllButton isToggled onToggle={onToggle} />);
	expect(button).toHaveAttribute('aria-expanded', 'true');
});
