import { createCustomCodeBlock } from './createCustomCodeBlock';

test('registers JavaScript highlighting for the editor', () => {
	const extension = createCustomCodeBlock({});
	const tree = extension.options.lowlight.highlight('javascript', 'const answer = 42;');
	const classes = JSON.stringify(tree);
	expect(classes).toContain('hljs-keyword');
});
