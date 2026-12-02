const locks = new WeakMap<HTMLElement, { count: number; overflow: string }>();

export const lockScroll = (element: HTMLElement) => {
	let entry = locks.get(element);
	if (!entry) {
		entry = { count: 0, overflow: element.style.overflow };
		locks.set(element, entry);
	}
	entry.count += 1;
	element.style.overflow = 'hidden';
	let released = false;
	return () => {
		if (released) return;
		released = true;
		const current = locks.get(element);
		if (!current) return;
		current.count -= 1;
		if (current.count === 0) {
			element.style.overflow = current.overflow;
			locks.delete(element);
		}
	};
};

// Registration order reflects opening order even when portals have different DOM parents.
const overlays: HTMLElement[] = [];

export const registerOverlay = (element: HTMLElement) => {
	overlays.push(element);
	let removed = false;
	return () => {
		if (removed) return;
		removed = true;
		const index = overlays.lastIndexOf(element);
		if (index !== -1) overlays.splice(index, 1);
	};
};

export const isTopOverlay = (element: HTMLElement) => overlays[overlays.length - 1] === element;
export const hasOverlay = () => overlays.length > 0;
