import { alignmentFixtures, htmlFixtures, unsafeHtmlFixtures } from '../TextHtml/htmlFixtures';
import { processHtmlContentClient } from './processHtmlContentClient';

test.each(['left', 'center', 'right', 'justify'])(
	'preserves canonical %s alignment only',
	(alignment) => {
		const { processedHtml } = processHtmlContentClient(
			`<h2 style="text-align: ${alignment}; color: red" onclick="alert(1)">Hello</h2>`,
		);
		const node = new DOMParser().parseFromString(processedHtml, 'text/html').querySelector('h2');
		expect(node?.getAttribute('style')).toBe(`text-align: ${alignment}`);
		expect(node?.hasAttribute('onclick')).toBe(false);
	},
);
test.each(['center !important', 'url(javascript:alert(1))', 'var(--x)', 'left; text-align: right'])(
	'rejects unsafe or ambiguous alignment %s',
	(value) => {
		const { processedHtml } = processHtmlContentClient(`<p style="text-align: ${value}">Hello</p>`);
		expect(
			new DOMParser()
				.parseFromString(processedHtml, 'text/html')
				.querySelector('p')
				?.hasAttribute('style'),
		).toBe(false);
	},
);

test('removes unsafe attributes and URLs while retaining safe text and image', () => {
	const { processedHtml } = processHtmlContentClient(
		'<p onclick="alert(1)">Safe<a href="javascript:alert(1)">Link</a><img src="/image.png" onerror="alert(1)"></p><script>alert(1)</script>',
	);
	const doc = new DOMParser().parseFromString(processedHtml, 'text/html');
	expect(doc.querySelector('script, [onclick], [onerror], a[href^="javascript:"]')).toBeNull();
	expect(doc.body.textContent).toContain('Safe');
	expect(doc.querySelector('img')?.getAttribute('src')).toBe('/image.png');
});
test('canonical alignment survives repeated processing', () => {
	const first = processHtmlContentClient(
		'<h3 style="text-align: right">Heading</h3>',
	).processedHtml;
	expect(processHtmlContentClient(first).processedHtml).toBe(first);
});

test.each(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'])('restores alignment on %s', (tag) => {
	const { processedHtml } = processHtmlContentClient(
		`<${tag} style="text-align: center">Text</${tag}>`,
	);
	const doc = new DOMParser().parseFromString(processedHtml, 'text/html');
	expect(doc.querySelector(tag)?.getAttribute('style')).toBe('text-align: center');
});
test.each(['div', 'span', 'ul', 'li', 'blockquote', 'a', 'table', 'td'])(
	'does not restore alignment on %s',
	(tag) => {
		const { processedHtml } = processHtmlContentClient(
			`<${tag} style="text-align: center">Text</${tag}>`,
		);
		expect(
			new DOMParser().parseFromString(processedHtml, 'text/html').querySelector('[style]'),
		).toBeNull();
	},
);

test.each(htmlFixtures)('retains shared fixture $name', ({ html, selector, count }) => {
	const { processedHtml } = processHtmlContentClient(html);
	const doc = new DOMParser().parseFromString(processedHtml, 'text/html');
	expect(doc.querySelectorAll(selector)).toHaveLength(count);
});

test.each(unsafeHtmlFixtures)('removes unsafe shared fixture $name', ({ html, forbidden }) => {
	const { processedHtml } = processHtmlContentClient(html);
	const doc = new DOMParser().parseFromString(processedHtml, 'text/html');
	expect(doc.querySelector(forbidden)).toBeNull();
});

test.each(alignmentFixtures)('shared CSS policy: $name', ({ html, style }) => {
	const { processedHtml } = processHtmlContentClient(html);
	const doc = new DOMParser().parseFromString(processedHtml, 'text/html');
	expect(doc.querySelector('p')?.getAttribute('style')).toBe(style);
	expect(doc.querySelector('p')?.textContent).toBe('Visible');
	const again = processHtmlContentClient(processedHtml).processedHtml;
	const repeated = new DOMParser().parseFromString(again, 'text/html');
	expect(repeated.querySelector('p')?.getAttribute('style')).toBe(style);
	expect(repeated.querySelector('p')?.textContent).toBe('Visible');
});
test('shared code content and language survive processing', () => {
	const { processedHtml, codeBlocks } = processHtmlContentClient(
		'<pre><code class="language-javascript">const answer = 42;\n\nreturn answer;</code></pre>',
	);
	const doc = new DOMParser().parseFromString(processedHtml, 'text/html');
	expect(doc.querySelector('code')?.textContent).toContain('const answer = 42;');
	expect(codeBlocks[0].content).toContain('return answer;');
	expect(codeBlocks[0].language).toBe('javascript');
});
