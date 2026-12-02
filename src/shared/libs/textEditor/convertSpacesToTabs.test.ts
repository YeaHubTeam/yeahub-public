import { convertSpacesToTabs } from './convertSpacesToTabs';

test.each([
	[1, ' '],
	[2, '\t'],
	[3, '\t '],
	[5, '\t\t '],
])('preserves residual indentation for %i spaces', (count, prefix) => {
	expect(convertSpacesToTabs(`${' '.repeat(count)}x`)).toBe(`${prefix}x`);
});

test('preserves empty lines, existing tabs and invalid tab sizes', () => {
	const input = '\tline\n\n   next';
	expect(convertSpacesToTabs(input)).toBe('\tline\n\n\t next');
	for (const size of [0, -1, 1.5, Number.NaN]) expect(convertSpacesToTabs(input, size)).toBe(input);
});
