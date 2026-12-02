export function convertSpacesToTabs(code: string, tabSize = 2): string {
	if (!Number.isInteger(tabSize) || tabSize <= 0) return code;
	return code
		.split('\n')
		.map((line) => {
			let i = 0;
			while (i < line.length && line[i] === ' ') i++;
			const tabs = '\t'.repeat(Math.floor(i / tabSize));
			const rest = line.slice(i);
			return tabs + ' '.repeat(i % tabSize) + rest;
		})
		.join('\n');
}
