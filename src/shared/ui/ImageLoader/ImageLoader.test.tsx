import * as React from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';

import { ImageLoader } from './ImageLoader';

jest.mock('@/shared/ui/Loader', () => ({ Loader: () => <span role="status">Loading</span> }));
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('next/image', () => {
	const ImageMock = ({ src, alt }: { src: string; alt: string }) => (
		<span role="img" aria-label={alt} data-src={src} />
	);
	return ImageMock;
});
let canvasResult: string | null = 'data:image/png;base64,Y3JvcA==';
let canvasError = false;
let latestCrop: (() => void) | undefined;
jest.mock('react-cropper', () => ({
	Cropper: React.forwardRef(function CropperMock({ crop }: { crop: () => void }, ref) {
		latestCrop = crop;
		React.useImperativeHandle(ref, () => ({
			cropper: {
				getCroppedCanvas: () => {
					if (canvasError) throw new Error('canvas error');
					return canvasResult === null ? null : { toDataURL: () => canvasResult };
				},
			},
		}));
		return (
			<button type="button" data-testid="cropper" onClick={crop}>
				crop
			</button>
		);
	}),
}));
jest.mock('@/shared/ui/Modal', () => ({
	Modal: ({
		isOpen,
		children,
		onClose,
		buttonPrimaryClick,
		buttonPrimaryDisabled,
	}: {
		isOpen: boolean;
		children: React.ReactNode;
		onClose: () => void;
		buttonPrimaryClick: () => void;
		buttonPrimaryDisabled: boolean;
	}) =>
		isOpen ? (
			<div role="dialog">
				{children}
				<button type="button" onClick={onClose}>
					close
				</button>
				<button type="button" disabled={buttonPrimaryDisabled} onClick={buttonPrimaryClick}>
					save
				</button>
			</div>
		) : null,
}));
jest.mock('@/shared/ui/FileLoader', () => ({
	Accept: { IMAGE: 'image/*' },
	Extension: { IMAGE: 'PNG' },
	FileLoader: ({ onChange }: { onChange: (files: File[]) => void }) => (
		<button
			type="button"
			onClick={() => onChange([new File(['x'], 'a.png', { type: 'image/png' })])}
		>
			upload
		</button>
	),
}));
let readerResult = 'data:image/png;base64,eA==';
let dimensions = { width: 200, height: 200 };
class Reader {
	result = readerResult;
	onload: (() => void) | null = null;
	onerror: (() => void) | null = null;
	abort = jest.fn();
	readAsDataURL() {
		this.onload?.();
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
const oldReader = global.FileReader,
	oldImage = global.Image;
beforeEach(() => {
	readerResult = 'data:image/png;base64,eA==';
	canvasResult = 'data:image/png;base64,Y3JvcA==';
	canvasError = false;
	dimensions = { width: 200, height: 200 };
	global.FileReader = Reader as unknown as typeof FileReader;
	global.Image = ImageStub as unknown as typeof Image;
});
afterEach(() => {
	global.FileReader = oldReader;
	global.Image = oldImage;
});
test('returns raw PNG payload without crop', () => {
	const setValue = jest.fn();
	render(<ImageLoader initialSrc={null} setValue={setValue} />);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(setValue).toHaveBeenCalledWith('eA==');
});
test('opens cropper when configured', () => {
	render(
		<ImageLoader
			initialSrc={null}
			cropper={{ aspectRatio: 1, title: 'Crop', description: 'Select' }}
		/>,
	);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(screen.getByTestId('cropper')).toBeInTheDocument();
});

test('preserves the original JPEG Data URL without crop', () => {
	readerResult = 'data:image/jpeg;base64,eA==';
	const setValue = jest.fn();
	render(<ImageLoader initialSrc={null} setValue={setValue} />);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(setValue).toHaveBeenCalledWith(readerResult);
});
test('rejects insufficient resolution', () => {
	dimensions = { width: 20, height: 20 };
	const setValue = jest.fn();
	render(
		<ImageLoader
			initialSrc={null}
			setValue={setValue}
			minResolution={{ width: 100, height: 100 }}
		/>,
	);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(setValue).not.toHaveBeenCalled();
	expect(screen.getByRole('alert')).toBeInTheDocument();
});

test('shows and removes a new local preview with no initial image', () => {
	const setValue = jest.fn();
	render(<ImageLoader initialSrc={null} setValue={setValue} />);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(screen.getByRole('img', { name: 'image_loader.image' })).toHaveAttribute(
		'data-src',
		'data:image/png;base64,eA==',
	);
	fireEvent.click(screen.getByRole('button', { name: 'image_loader.delete' }));
	expect(setValue).toHaveBeenLastCalledWith(null);
	expect(screen.queryByRole('img', { name: 'image_loader.image' })).not.toBeInTheDocument();
});

test('does not apply an old file reading result after deletion', () => {
	const readers: Reader[] = [];
	class DeferredReader extends Reader {
		readAsDataURL() {
			readers.push(this);
		}
	}
	global.FileReader = DeferredReader as unknown as typeof FileReader;
	const setValue = jest.fn();
	render(<ImageLoader initialSrc="/old.png" setValue={setValue} />);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	fireEvent.click(screen.getByRole('button', { name: 'image_loader.delete' }));
	expect(readers[0].abort).toHaveBeenCalled();
	act(() => readers[0].onload?.());
	expect(setValue).toHaveBeenCalledTimes(1);
	expect(setValue).toHaveBeenLastCalledWith(null);
});

const cropperProps = { aspectRatio: 1, title: 'Crop', description: 'Select' };
test('saves an explicitly confirmed crop and closes the dialog', () => {
	const setValue = jest.fn();
	render(<ImageLoader initialSrc={null} setValue={setValue} cropper={cropperProps} />);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(screen.getByRole('button', { name: 'save' })).toBeDisabled();
	fireEvent.click(screen.getByTestId('cropper'));
	expect(screen.getByRole('img', { name: 'image_loader.preview_large' })).toHaveAttribute(
		'data-src',
		'data:image/png;base64,Y3JvcA==',
	);
	expect(setValue).not.toHaveBeenCalled();
	fireEvent.click(screen.getByRole('button', { name: 'save' }));
	expect(setValue).toHaveBeenCalledWith('Y3JvcA==');
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	expect(screen.getByRole('img', { name: 'image_loader.image' })).toHaveAttribute(
		'data-src',
		'data:image/png;base64,Y3JvcA==',
	);
});
test('closing an unconfirmed crop does not commit it', () => {
	const setValue = jest.fn();
	render(<ImageLoader initialSrc={null} setValue={setValue} cropper={cropperProps} />);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	fireEvent.click(screen.getByTestId('cropper'));
	fireEvent.click(screen.getByRole('button', { name: 'close' }));
	expect(setValue).not.toHaveBeenCalled();
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
test.each(['missing', 'throws', 'empty'])('rejects %s canvas and clears previous crop', (mode) => {
	const setValue = jest.fn();
	render(<ImageLoader initialSrc={null} setValue={setValue} cropper={cropperProps} />);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	fireEvent.click(screen.getByTestId('cropper'));
	expect(screen.getByRole('button', { name: 'save' })).toBeEnabled();
	canvasResult = mode === 'empty' ? 'data:image/png;base64,' : null;
	canvasError = mode === 'throws';
	fireEvent.click(screen.getByTestId('cropper'));
	expect(screen.getByRole('button', { name: 'save' })).toBeDisabled();
	expect(screen.getByRole('alert')).toBeInTheDocument();
	expect(setValue).not.toHaveBeenCalled();
});
test('rejects excessive dimensions', () => {
	const setValue = jest.fn();
	render(
		<ImageLoader
			initialSrc={null}
			setValue={setValue}
			maxResolution={{ width: 100, height: 100 }}
		/>,
	);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(screen.getByRole('alert')).toBeInTheDocument();
	expect(setValue).not.toHaveBeenCalled();
});

test('reports FileReader failure and finishes loading', () => {
	class FailedReader extends Reader {
		readAsDataURL() {
			this.onerror?.();
		}
	}
	global.FileReader = FailedReader as unknown as typeof FileReader;
	const setValue = jest.fn();
	render(<ImageLoader initialSrc={null} setValue={setValue} />);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(screen.getByRole('alert')).toBeInTheDocument();
	expect(screen.queryByRole('status')).not.toBeInTheDocument();
	expect(setValue).not.toHaveBeenCalled();
});
test('reports image decoding failure and finishes loading', () => {
	class FailedImage extends ImageStub {
		set src(_value: string) {
			this.onerror?.();
		}
	}
	global.Image = FailedImage as unknown as typeof Image;
	const setValue = jest.fn();
	render(<ImageLoader initialSrc={null} setValue={setValue} />);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(screen.getByRole('alert')).toBeInTheDocument();
	expect(screen.queryByRole('status')).not.toBeInTheDocument();
	expect(setValue).not.toHaveBeenCalled();
});
test('ignores a superseded read and aborts the current read on unmount', () => {
	const readers: Reader[] = [];
	class DeferredReader extends Reader {
		readAsDataURL() {
			readers.push(this);
		}
	}
	global.FileReader = DeferredReader as unknown as typeof FileReader;
	const setValue = jest.fn();
	const { unmount } = render(<ImageLoader initialSrc={null} setValue={setValue} />);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(readers[0].abort).toHaveBeenCalled();
	act(() => readers[0].onload?.());
	expect(setValue).not.toHaveBeenCalled();
	unmount();
	expect(readers[1].abort).toHaveBeenCalled();
	act(() => readers[1].onload?.());
	expect(setValue).not.toHaveBeenCalled();
});
test('external closure cancels an outstanding crop read', () => {
	const readers: Reader[] = [];
	class DeferredReader extends Reader {
		readAsDataURL() {
			readers.push(this);
		}
	}
	global.FileReader = DeferredReader as unknown as typeof FileReader;
	const setValue = jest.fn();
	const { rerender } = render(
		<ImageLoader initialSrc={null} isOpenProp setValue={setValue} cropper={cropperProps} />,
	);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	rerender(
		<ImageLoader initialSrc={null} isOpenProp={false} setValue={setValue} cropper={cropperProps} />,
	);
	expect(readers[0].abort).toHaveBeenCalled();
	act(() => readers[0].onload?.());
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	expect(setValue).not.toHaveBeenCalled();
});

test('replacing a file clears the previous crop until a new crop is produced', () => {
	const readers: Reader[] = [];
	class DeferredReader extends Reader {
		readAsDataURL() {
			readers.push(this);
		}
	}
	global.FileReader = DeferredReader as unknown as typeof FileReader;
	const setValue = jest.fn();
	render(<ImageLoader initialSrc={null} setValue={setValue} cropper={cropperProps} />);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	act(() => readers[0].onload?.());
	fireEvent.click(screen.getByTestId('cropper'));
	expect(screen.getByRole('button', { name: 'save' })).toBeEnabled();
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(screen.getByRole('button', { name: 'save' })).toBeDisabled();
	expect(screen.queryByTestId('cropper')).not.toBeInTheDocument();
	act(() => readers[1].onload?.());
	expect(screen.getByRole('button', { name: 'save' })).toBeDisabled();
	expect(setValue).not.toHaveBeenCalled();
});

test('keeps an open crop dialog usable when replacement reading fails', () => {
	const readers: Reader[] = [];
	class DeferredReader extends Reader {
		readAsDataURL() {
			readers.push(this);
		}
	}
	global.FileReader = DeferredReader as unknown as typeof FileReader;
	const setValue = jest.fn();
	render(<ImageLoader initialSrc={null} setValue={setValue} cropper={cropperProps} />);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	act(() => readers[0].onload?.());
	fireEvent.click(screen.getByTestId('cropper'));
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	act(() => readers[1].onerror?.());
	expect(screen.getByRole('dialog')).toBeInTheDocument();
	expect(screen.getByRole('button', { name: 'save' })).toBeDisabled();
	expect(screen.getByRole('alert')).toBeInTheDocument();
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	act(() => readers[2].onload?.());
	expect(screen.getByTestId('cropper')).toBeInTheDocument();
	fireEvent.click(screen.getByRole('button', { name: 'close' }));
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	expect(setValue).not.toHaveBeenCalled();
});
test('ignores a stale crop callback after a replacement and close', () => {
	const setValue = jest.fn();
	render(<ImageLoader initialSrc={null} setValue={setValue} cropper={cropperProps} />);
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	const stale = latestCrop!;
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	act(() => stale());
	expect(screen.getByRole('button', { name: 'save' })).toBeDisabled();
	fireEvent.click(screen.getByRole('button', { name: 'close' }));
	act(() => stale());
	fireEvent.click(screen.getByRole('button', { name: 'upload' }));
	expect(screen.getByRole('button', { name: 'save' })).toBeDisabled();
	expect(setValue).not.toHaveBeenCalled();
});
