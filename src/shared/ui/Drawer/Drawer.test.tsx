import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Modal } from '@/shared/ui/Modal';

import { Drawer } from './Drawer';

it('renders accessible drawer, handles close and restores focus and overflow', async () => {
	const user = userEvent.setup();
	const close = jest.fn();
	const opener = document.createElement('button');
	document.body.appendChild(opener);
	opener.focus();
	document.body.style.overflow = 'scroll';
	const { rerender, unmount } = render(
		<Drawer isOpen onClose={close} hasCloseButton>
			<button>Inside</button>
		</Drawer>,
	);
	const drawer = await screen.findByRole('dialog', { name: 'Боковая панель' });
	expect(drawer.parentElement).toHaveAttribute('aria-hidden', 'false');
	expect(document.body.style.overflow).toBe('hidden');
	expect(within(drawer).getByRole('button', { name: 'Закрыть панель' })).toHaveFocus();
	await user.tab();
	expect(screen.getByRole('button', { name: 'Inside' })).toHaveFocus();
	await user.tab();
	expect(within(drawer).getByRole('button', { name: 'Закрыть панель' })).toHaveFocus();
	fireEvent.keyDown(document, { key: 'Escape' });
	expect(close).toHaveBeenCalledTimes(1);
	rerender(
		<Drawer isOpen={false} onClose={close} hasCloseButton>
			<button>Inside</button>
		</Drawer>,
	);
	expect(opener).toHaveFocus();
	expect(document.body.style.overflow).toBe('scroll');
	unmount();
	opener.remove();
	document.body.style.overflow = '';
});
it('supports explicit width and mainLayout while preserving body default', async () => {
	const main = document.createElement('main');
	document.body.appendChild(main);
	const { unmount } = render(
		<Drawer isOpen width={420} rootName="mainLayout" onClose={jest.fn()}>
			Content
		</Drawer>,
	);
	const drawer = await screen.findByRole('dialog');
	expect(main.contains(drawer)).toBe(true);
	expect(drawer).toHaveClass('absolute');
	expect(drawer).toHaveStyle({ width: '420px' });
	expect(main.style.overflow).toBe('hidden');
	unmount();
	expect(main.style.overflow).toBe('');
	main.remove();
});
it('keeps scroll locked when nested overlays close out of order', async () => {
	document.body.style.overflow = 'auto';
	const { rerender, unmount } = render(
		<>
			<Drawer isOpen onClose={jest.fn()}>
				<button>Drawer</button>
			</Drawer>
			<Modal isOpen onClose={jest.fn()} title="Modal">
				Content
			</Modal>
		</>,
	);
	expect(await screen.findAllByRole('dialog')).toHaveLength(2);
	expect(document.body.style.overflow).toBe('hidden');
	rerender(
		<>
			<Drawer isOpen={false} onClose={jest.fn()}>
				<button>Drawer</button>
			</Drawer>
			<Modal isOpen onClose={jest.fn()} title="Modal">
				Content
			</Modal>
		</>,
	);
	expect(document.body.style.overflow).toBe('hidden');
	unmount();
	expect(document.body.style.overflow).toBe('auto');
	document.body.style.overflow = '';
});

it('uses the existing portal root and dismisses from its close button and backdrop', async () => {
	const root = document.createElement('div');
	root.id = 'drawer-root';
	document.body.appendChild(root);
	const close = jest.fn();
	const user = userEvent.setup();
	const { unmount } = render(
		<Drawer isOpen hasCloseButton onClose={close}>
			Content
		</Drawer>,
	);
	const drawer = await screen.findByRole('dialog');
	expect(root.contains(drawer)).toBe(true);
	await user.click(within(drawer).getByRole('button', { name: 'Закрыть панель' }));
	await user.click(screen.getByTestId('close-backdrop'));
	expect(close).toHaveBeenCalledTimes(2);
	unmount();
	root.remove();
});

it('handles the most recently opened overlay across different portal roots', () => {
	const main = document.createElement('main');
	document.body.appendChild(main);
	const drawerClose = jest.fn();
	const modalClose = jest.fn();
	const view = render(
		<>
			<Modal isOpen title="First modal" onClose={modalClose}>
				<button>Modal action</button>
			</Modal>
			<Drawer isOpen={false} rootName="mainLayout" onClose={drawerClose}>
				<button>Drawer action</button>
			</Drawer>
		</>,
	);
	view.rerender(
		<>
			<Modal isOpen title="First modal" onClose={modalClose}>
				<button>Modal action</button>
			</Modal>
			<Drawer isOpen rootName="mainLayout" onClose={drawerClose}>
				<button>Drawer action</button>
			</Drawer>
		</>,
	);
	const drawer = screen.getByRole('dialog', { name: 'Боковая панель' });
	expect(drawer).toContainElement(document.activeElement as HTMLElement);
	fireEvent.keyDown(document, { key: 'Escape' });
	expect(drawerClose).toHaveBeenCalledTimes(1);
	expect(modalClose).not.toHaveBeenCalled();
	view.rerender(
		<>
			<Modal isOpen title="First modal" onClose={modalClose}>
				<button>Modal action</button>
			</Modal>
			<Drawer isOpen={false} rootName="mainLayout" onClose={drawerClose}>
				<button>Drawer action</button>
			</Drawer>
		</>,
	);
	expect(screen.getByRole('dialog', { name: 'First modal' })).toContainElement(
		document.activeElement as HTMLElement,
	);
	view.unmount();
	main.remove();
});

it('does not steal focus or unlock the body when the lower overlay unmounts first', () => {
	const close = jest.fn();
	const view = render(
		<>
			<Drawer isOpen onClose={close}>
				<button>Drawer action</button>
			</Drawer>
			<Modal isOpen title="Top modal" onClose={close}>
				<button>Modal action</button>
			</Modal>
		</>,
	);
	const modal = screen.getByRole('dialog', { name: 'Top modal' });
	view.rerender(
		<>
			<Drawer isOpen={false} onClose={close}>
				<button>Drawer action</button>
			</Drawer>
			<Modal isOpen title="Top modal" onClose={close}>
				<button>Modal action</button>
			</Modal>
		</>,
	);
	expect(modal).toContainElement(document.activeElement as HTMLElement);
	expect(document.body.style.overflow).toBe('hidden');
	view.unmount();
	expect(document.body.style.overflow).toBe('');
});

it.each(['left', 'right', 'bottom'] as const)('preserves the %s position', async (position) => {
	const { unmount } = render(
		<Drawer isOpen position={position} width={480} onClose={jest.fn()}>
			Content
		</Drawer>,
	);
	const drawer = await screen.findByRole('dialog');
	expect(drawer).toHaveClass(position);
	if (position === 'bottom') expect(drawer.style.width).toBe('');
	else expect(drawer).toHaveStyle({ width: '480px' });
	unmount();
});
