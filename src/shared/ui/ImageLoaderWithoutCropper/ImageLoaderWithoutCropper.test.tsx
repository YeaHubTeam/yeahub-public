import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { ImageLoaderWithoutCropper } from './ImageLoaderWithoutCropper';

jest.mock('@/shared/ui/Loader', () => ({ Loader: () => <span role="status">Loading</span> }));
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/shared/ui/FileLoader', () => ({
	Accept: { IMAGE: 'image/*' },
	Extension: { IMAGE: 'JPG,PNG' },
	FileLoader: ({
		disabled,
		onChange,
	}: {
		disabled?: boolean;
		onChange: (files: File[]) => void;
	}) => (
		<button
			type="button"
			disabled={disabled}
			onClick={() => onChange([new File(['x'], 'a.png', { type: 'image/png' })])}
		>
			upload
		</button>
	),
}));
let dimensions = { width: 200, height: 200 };
let shouldFail = false;
class Reader {
	result = 'data:image/png;base64,eA==';
	onload: (() => void) | null = null;
	onerror: (() => void) | null = null;
	abort = jest.fn();
	readAsDataURL() {
		if (shouldFail) this.onerror?.();
		else this.onload?.();
	}
}
class ImageStub {
	width = dimensions.width;
	height = dimensions.height;
	onload: (() => void) | null = null;
	onerror: (() => void) | null = null;
	set src(_value: string) {
		this.onload?.();
	}
}
const originalReader = global.FileReader;
const originalImage = global.Image;
beforeEach(() => {
	dimensions = { width: 200, height: 200 };
	shouldFail = false;
	global.FileReader = Reader as unknown as typeof FileReader;
	global.Image = ImageStub as unknown as typeof Image;
});
afterEach(() => {
	global.FileReader = originalReader;
	global.Image = originalImage;
});
test('honors disabled and displays an existing preview', () => {
	render(
		<ImageLoaderWithoutCropper
			changeImage={jest.fn()}
			removeImage={jest.fn()}
			initialSrc="/image.png"
			disabled
		/>,
	);
	expect(screen.getByRole('button', { name: 'upload' })).toBeDisabled();
	expect(screen.getByRole('button', { name: 'image_loader.delete' })).toBeDisabled();
});
test('returns a full Data URL and removes an existing image', async () => {
	const change = jest.fn(),
		remove = jest.fn();
	render(
		<ImageLoaderWithoutCropper changeImage={change} removeImage={remove} initialSrc="/image.png" />,
	);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	await waitFor(() => expect(change).toHaveBeenCalledWith('data:image/png;base64,eA=='));
	fireEvent.click(screen.getByRole('button', { name: 'image_loader.delete' }));
	expect(remove).toHaveBeenCalledTimes(1);
});
test('reports invalid dimensions and file reading errors', async () => {
	dimensions = { width: 50, height: 50 };
	render(
		<ImageLoaderWithoutCropper
			changeImage={jest.fn()}
			removeImage={jest.fn()}
			initialSrc={null}
			minResolution={{ width: 100, height: 100 }}
		/>,
	);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
	shouldFail = true;
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(screen.getByRole('alert')).toBeInTheDocument();
});

test('cancels a pending read when disabled or when the external image changes', () => {
	const readers: Reader[] = [];
	class DeferredReader extends Reader {
		readAsDataURL() {
			readers.push(this);
		}
	}
	global.FileReader = DeferredReader as unknown as typeof FileReader;
	const change = jest.fn();
	const remove = jest.fn();
	const { rerender } = render(
		<ImageLoaderWithoutCropper changeImage={change} removeImage={remove} initialSrc={null} />,
	);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	rerender(
		<ImageLoaderWithoutCropper
			changeImage={change}
			removeImage={remove}
			initialSrc={null}
			disabled
		/>,
	);
	expect(readers[0].abort).toHaveBeenCalled();
	readers[0].onload?.();
	expect(change).not.toHaveBeenCalled();
	rerender(
		<ImageLoaderWithoutCropper changeImage={change} removeImage={remove} initialSrc={null} />,
	);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	rerender(
		<ImageLoaderWithoutCropper changeImage={change} removeImage={remove} initialSrc="/new.png" />,
	);
	expect(readers[1].abort).toHaveBeenCalled();
	readers[1].onload?.();
	expect(change).not.toHaveBeenCalled();
});

test('reports decode failure and recovers on a subsequent valid file', () => {
	class FailedImage extends ImageStub {
		set src(_value: string) {
			this.onerror?.();
		}
	}
	global.Image = FailedImage as unknown as typeof Image;
	const change = jest.fn();
	render(
		<ImageLoaderWithoutCropper changeImage={change} removeImage={jest.fn()} initialSrc={null} />,
	);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(screen.getByRole('alert')).toBeInTheDocument();
	expect(screen.queryByRole('status')).not.toBeInTheDocument();
	global.Image = ImageStub as unknown as typeof Image;
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(screen.queryByRole('alert')).not.toBeInTheDocument();
	expect(change).toHaveBeenCalledWith('data:image/png;base64,eA==');
});
test('rejects maximum resolution', () => {
	const change = jest.fn();
	render(
		<ImageLoaderWithoutCropper
			changeImage={change}
			removeImage={jest.fn()}
			initialSrc={null}
			maxResolution={{ width: 100, height: 100 }}
		/>,
	);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(screen.getByRole('alert')).toBeInTheDocument();
	expect(change).not.toHaveBeenCalled();
});
test('ignores a superseded read and a callback following unmount', () => {
	const readers: Reader[] = [];
	class DeferredReader extends Reader {
		readAsDataURL() {
			readers.push(this);
		}
	}
	global.FileReader = DeferredReader as unknown as typeof FileReader;
	const change = jest.fn();
	const { unmount } = render(
		<ImageLoaderWithoutCropper changeImage={change} removeImage={jest.fn()} initialSrc={null} />,
	);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(readers[0].abort).toHaveBeenCalled();
	readers[0].onload?.();
	expect(change).not.toHaveBeenCalled();
	unmount();
	expect(readers[1].abort).toHaveBeenCalled();
	readers[1].onload?.();
	expect(change).not.toHaveBeenCalled();
});
