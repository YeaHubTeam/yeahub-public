export const htmlFixtures = [
	{
		name: 'paragraph and headings',
		html: '<p>Text</p><h1>One</h1><h2>Two</h2><h3>Three</h3><h4>Four</h4><h5>Five</h5><h6>Six</h6>',
		selector: 'p, h1, h2, h3, h4, h5, h6',
		count: 7,
	},
	{
		name: 'lists and quote',
		html: '<ul><li>A</li></ul><ol><li>B</li></ol><blockquote>C</blockquote>',
		selector: 'ul, ol, li, blockquote',
		count: 5,
	},
	{
		name: 'links images and tables',
		html: '<a href="https://example.invalid">Link</a><img src="/image.png" alt="Image"><table><tbody><tr><td>Cell</td></tr></tbody></table>',
		selector: 'a, img, table, td',
		count: 4,
	},
	{
		name: 'inline and block code',
		html: '<p><code>x</code></p><pre><code class="language-javascript">const x = 1;</code></pre>',
		selector: 'code',
		count: 2,
	},
];

export const unsafeHtmlFixtures = [
	{
		name: 'foreign namespace with an event handler',
		html: '<svg><foreignObject><p style="text-align:center" onclick="alert(1)">Text</p></foreignObject></svg>',
		forbidden: 'foreignObject,[onclick],[style]',
	},
	{
		name: 'event handler and script',
		html: '<p onclick="alert(1)">safe</p><script>alert(1)</script>',
		forbidden: 'script,[onclick]',
	},
	{
		name: 'dangerous link',
		html: '<a href="javascript:alert(1)">link</a>',
		forbidden: 'a[href^="javascript:"]',
	},
	{
		name: 'dangerous image handler',
		html: '<img src="/image.png" onerror="alert(1)">',
		forbidden: '[onerror]',
	},
	{
		name: 'unsafe CSS',
		html: '<p style="position:fixed; background:url(javascript:alert(1))">text</p>',
		forbidden: '[style]',
	},
];

export const alignmentFixtures = [
	...['left', 'center', 'right', 'justify'].map((value) => ({
		name: value,
		html: `<p style="color:red;text-align:${value};background:url(javascript:alert(1))">Visible</p>`,
		style: `text-align: ${value}`,
	})),
	{
		name: 'repeated',
		html: '<p style="text-align:left;text-align:right">Visible</p>',
		style: null,
	},
	{ name: 'important', html: '<p style="text-align:center!important">Visible</p>', style: null },
	{ name: 'unsafe value', html: '<p style="text-align:var(--x)">Visible</p>', style: null },
];
