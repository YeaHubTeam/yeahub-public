import { fireEvent, render, screen } from '@testing-library/react';

import { FileLoader } from './FileLoader';
import { Accept, Extension } from './types';

jest.mock('next/image', () => () => null);
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
test('accepts matching files and reports rejected files', () => {
	const change = jest.fn();
	const reject = jest.fn();
	const { container } = render(
		<FileLoader
			accept={Accept.IMAGE}
			extensionsText={Extension.IMAGE}
			fileTypeText="image"
			onChange={change}
			onReject={reject}
			maxFileMBSize={1}
		/>,
	);
	const good = new File(['ok'], 'a.png', { type: 'image/png' });
	const bad = new File(['bad'], 'a.txt', { type: 'text/plain' });
	fireEvent.change(container.querySelector('input')!, { target: { files: [good, bad] } });
	expect(change).toHaveBeenCalledWith([good]);
	expect(reject).toHaveBeenCalledWith([bad]);
	expect(screen.getByRole('alert')).toBeInTheDocument();
});
test('blocks drops when drag and drop is disabled', () => {
	const change = jest.fn();
	render(
		<FileLoader
			accept={Accept.IMAGE}
			extensionsText={Extension.IMAGE}
			fileTypeText="image"
			onChange={change}
			isDragDropEnabled={false}
		/>,
	);
	fireEvent.drop(screen.getByRole('button'), {
		dataTransfer: { files: [new File(['x'], 'a.png', { type: 'image/png' })] },
	});
	expect(change).not.toHaveBeenCalled();
});

test('enforces maximum size and preserves accumulated accepted files', () => {
	const change = jest.fn();
	const reject = jest.fn();
	const { container } = render(
		<FileLoader
			accept={Accept.IMAGE}
			extensionsText={Extension.IMAGE}
			fileTypeText="image"
			onChange={change}
			onReject={reject}
			maxFileMBSize={0.000002}
			multiply
		/>,
	);
	const input = container.querySelector('input')!;
	const one = new File(['a'], 'one.png', { type: 'image/png' });
	const two = new File(['a'], 'two.jpeg', { type: 'image/jpeg' });
	const tooLarge = new File(['abcdef'], 'big.png', { type: 'image/png' });
	fireEvent.change(input, { target: { files: [one, tooLarge] } });
	expect(change).toHaveBeenLastCalledWith([one]);
	expect(reject).toHaveBeenCalledWith([tooLarge]);
	fireEvent.change(input, { target: { files: [two] } });
	expect(change).toHaveBeenLastCalledWith([one, two]);
});
test('disabled loader does not accept a file', () => {
	const change = jest.fn();
	const { container } = render(
		<FileLoader
			accept={Accept.IMAGE}
			extensionsText={Extension.IMAGE}
			fileTypeText="image"
			onChange={change}
			disabled
		/>,
	);
	fireEvent.change(container.querySelector('input')!, {
		target: { files: [new File(['a'], 'one.png', { type: 'image/png' })] },
	});
	expect(change).not.toHaveBeenCalled();
});

test('supports keyboard activation and repeated selection of the same file', () => {
	const change = jest.fn();
	const { container } = render(
		<FileLoader
			accept={Accept.IMAGE}
			extensionsText={Extension.IMAGE}
			fileTypeText="image"
			onChange={change}
		/>,
	);
	const input = container.querySelector('input')!;
	const open = jest.spyOn(input, 'click').mockImplementation(() => {});
	fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
	expect(open).toHaveBeenCalledTimes(1);
	const file = new File(['x'], 'same.png', { type: 'image/png' });
	fireEvent.change(input, { target: { files: [file] } });
	fireEvent.change(input, { target: { files: [file] } });
	expect(change).toHaveBeenCalledTimes(2);
	expect(input.value).toBe('');
});

test('accepts a drop and preserves accumulated files when a later drop is rejected', () => {
	const change = jest.fn();
	const reject = jest.fn();
	render(
		<FileLoader
			accept={Accept.IMAGE}
			extensionsText={Extension.IMAGE}
			fileTypeText="image"
			onChange={change}
			onReject={reject}
			multiply
		/>,
	);
	const area = screen.getByRole('button');
	const image = new File(['x'], 'image.png', { type: 'image/png' });
	const text = new File(['x'], 'text.txt', { type: 'text/plain' });
	fireEvent.drop(area, { dataTransfer: { files: [image] } });
	fireEvent.drop(area, { dataTransfer: { files: [text] } });
	expect(change).toHaveBeenCalledTimes(1);
	expect(reject).toHaveBeenCalledWith([text]);
	fireEvent.drop(area, { dataTransfer: { files: [image] } });
	expect(change).toHaveBeenLastCalledWith([image, image]);
});

test('has an accessible name without drag and drop and opens on Space', () => {
	const { container } = render(
		<FileLoader
			accept={Accept.IMAGE}
			extensionsText={Extension.IMAGE}
			fileTypeText="image"
			onChange={jest.fn()}
			isDragDropEnabled={false}
		/>,
	);
	const input = container.querySelector('input')!;
	const open = jest.spyOn(input, 'click').mockImplementation(() => {});
	fireEvent.keyDown(screen.getByRole('button', { name: 'file_loader.link image' }), { key: ' ' });
	expect(open).toHaveBeenCalledTimes(1);
	expect(input.getAttribute('accept')?.split(',')).not.toContain('avif');
});
