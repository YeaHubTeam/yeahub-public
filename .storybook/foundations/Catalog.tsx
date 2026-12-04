import {
	type CSSProperties,
	type ReactNode,
	useEffect,
	useRef,
	useState,
	useSyncExternalStore,
} from 'react';

import { useScreenSize } from '@/shared/libs';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Flex, type FlexProps } from '@/shared/ui/Flex';
import flexStyles from '@/shared/ui/Flex/Flex.module.css';
import { Icon } from '@/shared/ui/Icon';
import { Text } from '@/shared/ui/Text';
import { variantToTagMapping } from '@/shared/ui/Text/Text';
import type { TextVariant } from '@/shared/ui/Text/types';

const grid = {
	display: 'grid',
	gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
	gap: 12,
};
const panel = {
	padding: 12,
	border: '1px solid var(--border-color)',
	borderRadius: 8,
	minWidth: 0,
};
const copy = (value: string) => {
	void navigator.clipboard?.writeText(value);
};

let revision = 0;
let observer: MutationObserver | undefined;
let frame: number | undefined;
const listeners = new Set<() => void>();
const scheduleUpdate = () => {
	if (frame !== undefined) return;
	frame = requestAnimationFrame(() => {
		frame = undefined;
		revision += 1;
		listeners.forEach((listener) => listener());
	});
};
const subscribe = (listener: () => void) => {
	listeners.add(listener);
	if (listeners.size === 1) {
		observer = new MutationObserver(scheduleUpdate);
		observer.observe(document.documentElement, {
			attributes: true,
			subtree: true,
			attributeFilter: ['class', 'style'],
		});
		window.addEventListener('resize', scheduleUpdate);
	}
	return () => {
		listeners.delete(listener);
		if (listeners.size === 0) {
			observer?.disconnect();
			observer = undefined;
			window.removeEventListener('resize', scheduleUpdate);
			if (frame !== undefined) cancelAnimationFrame(frame);
			frame = undefined;
		}
	};
};
const snapshot = () => revision;
const serverSnapshot = () => 0;
const useCatalogRevision = () => useSyncExternalStore(subscribe, snapshot, serverSnapshot);

function allTokens() {
	const found = new Set<string>();
	const scan = (rules: CSSRuleList) => {
		for (const rule of Array.from(rules)) {
			if ('style' in rule && rule.style instanceof CSSStyleDeclaration) {
				for (const name of Array.from(rule.style)) if (name.startsWith('--')) found.add(name);
			}
			if ('cssRules' in rule) scan((rule as CSSGroupingRule).cssRules);
		}
	};
	for (const sheet of Array.from(document.styleSheets)) {
		try {
			scan(sheet.cssRules);
		} catch {
			/* inaccessible stylesheets */
		}
	}
	return [...found].sort();
}
function useTokens() {
	const [names] = useState<string[]>(() => (typeof document === 'undefined' ? [] : allTokens()));
	return names;
}
const Measured = ({
	children,
	property = 'color',
	onValue,
}: {
	children: ReactNode;
	property?: string;
	onValue?: (s: CSSStyleDeclaration) => string;
}) => {
	const ref = useRef<HTMLDivElement>(null);
	const [value, setValue] = useState('');
	const version = useCatalogRevision();
	useEffect(() => {
		if (!ref.current) return;
		const read = () => {
			const s = getComputedStyle(ref.current!.firstElementChild ?? ref.current!);
			setValue(onValue ? onValue(s) : s.getPropertyValue(property));
		};
		read();
	}, [property, onValue, version]);
	return (
		<div ref={ref}>
			{children}
			<small>{value}</small>
		</div>
	);
};
const TokenRow = ({
	name,
	kind = 'color',
}: {
	name: string;
	kind?: 'color' | 'shadow' | 'text';
}) => {
	const ref = useRef<HTMLDivElement>(null);
	const [value, setValue] = useState('');
	const version = useCatalogRevision();
	useEffect(() => {
		const read = () => {
			if (!ref.current) return;
			const s = getComputedStyle(ref.current);
			const token = s.getPropertyValue(name).trim();
			setValue(
				!token
					? ''
					: kind === 'color'
						? s.backgroundColor
						: kind === 'shadow'
							? s.boxShadow
							: token,
			);
		};
		read();
	}, [name, kind, version]);
	return (
		<div style={panel}>
			<div
				ref={ref}
				style={
					kind === 'color'
						? { backgroundColor: `var(${name})`, height: 48 }
						: kind === 'shadow'
							? { boxShadow: `var(${name})`, height: 48, background: 'var(--background-block)' }
							: undefined
				}
			/>
			<button type="button" onClick={() => copy(name)}>
				{name}
			</button>
			<div>{value || 'Не определён в текущем контексте'}</div>
		</div>
	);
};
export const Colors = () => {
	const names = useTokens().filter((n) =>
		/^--(color-|background-|text-color-|border-|icon-|error-color-|caret-color-|svg-color-|button-(background|text-color|border)|link-text-color-|tariff-button-(border|text-color)|logo-text-color)/.test(
			n,
		),
	);
	const groups = names.reduce<Record<string, string[]>>((a, n) => {
		const group = n.startsWith('--color-') ? n.slice(8).split('-')[0] : 'semantic';
		(a[group] ??= []).push(n);
		return a;
	}, {});
	return (
		<section>
			<h1>Colors</h1>
			<p>Нажмите имя, чтобы скопировать. Значение — вычисленный цвет текущего контекста.</p>
			{Object.entries(groups).map(([group, items]) => (
				<section key={group}>
					<h2>{group}</h2>
					<div style={grid}>
						{items.map((n) => (
							<TokenRow key={n} name={n} />
						))}
					</div>
				</section>
			))}
		</section>
	);
};
export const Typography = () => {
	const names = useTokens().filter((n) => /^--font-(size|weight)-/.test(n));
	return (
		<section>
			<h1>Typography</h1>
			<h2>Tokens</h2>
			<div style={grid}>
				{names.map((n) => (
					<TokenRow key={n} name={n} kind="text" />
				))}
			</div>
			<h2>Text: standard / spacious</h2>
			{(Object.keys(variantToTagMapping) as TextVariant[]).map((variant) => (
				<div key={variant} style={panel}>
					{(['standard', 'spacious'] as const).map((typography) => (
						<div key={typography}>
							<b>
								{variant} / {typography}
							</b>
							<Measured onValue={typographyValue}>
								<Text variant={variant} typography={typography}>
									Пример текста — English 1234567890 !@#%&amp;
								</Text>
							</Measured>
						</div>
					))}
				</div>
			))}
			<h2>Manrope variable: диапазон шрифта, не tokens</h2>
			{[200, 300, 400, 500, 600, 700, 800].map((w) => (
				<div key={w} style={{ fontWeight: w }}>
					{w}: Съешь ещё этих мягких французских булок — The quick brown fox 0123456789
				</div>
			))}
			<h2>Ограничение строк</h2>
			<Text variant="body3" maxRows={2}>
				Длинный текст для примера ограничения строк. Пример текста для проверки переноса и усечения.
				Длинный текст для примера ограничения строк.
			</Text>
		</section>
	);
};
const typographyValue = (s: CSSStyleDeclaration) =>
	`font-size: ${s.fontSize}; weight: ${s.fontWeight}; line-height: ${s.lineHeight}`;
export const Spacing = () => {
	const names = useTokens().filter((n) =>
		/^--(section-m-b|container-m-b|container-padding)/.test(n),
	);
	const gaps = Object.keys(flexStyles)
		.filter((k) => /^gap\d+$/.test(k))
		.sort((a, b) => Number(a.slice(3)) - Number(b.slice(3)));
	return (
		<section>
			<h1>Spacing</h1>
			<p>
				Общей шкалы padding/margin нет. Ниже существующие container и section tokens и gap Flex.
			</p>
			<div style={grid}>
				{names.map((n) => (
					<TokenRow key={n} name={n} kind="text" />
				))}
			</div>
			<h2>Flex gap</h2>
			{gaps.map((k) => (
				<div key={k}>
					<b>{k}</b>
					<Measured property="gap">
						<Flex gap={k.slice(3) as FlexProps['gap']}>
							<span style={{ background: 'var(--color-purple-300)', width: 20, height: 20 }} />
							<span style={{ background: 'var(--color-purple-300)', width: 20, height: 20 }} />
						</Flex>
					</Measured>
				</div>
			))}
		</section>
	);
};
export const Borders = () => {
	const names = useTokens().filter((n) => /(?:radius|border)/.test(n));
	return (
		<section>
			<h1>Borders &amp; Radius</h1>
			<p>
				Цветовые border tokens — ниже; глобальные размеры radius представлены только при наличии
				соответствующих переменных. Примеры имеют локальные стили компонентов.
			</p>
			<div style={grid}>
				{names.map((n) => (
					<TokenRow key={n} name={n} kind="text" />
				))}
			</div>
			<h2>Локальные стили компонентов</h2>
			<Card>
				<p>Card</p>
			</Card>
			<Button>Button</Button>
		</section>
	);
};
export const Shadows = () => {
	const names = useTokens().filter((n) => n.includes('shadow'));
	return (
		<section>
			<h1>Shadows</h1>
			<div style={grid}>
				{names.map((n) => (
					<TokenRow key={n} name={n} kind="shadow" />
				))}
			</div>
		</section>
	);
};
export const Themes = () => {
	const names = useTokens().filter((n) =>
		/^--(background-|text-color-|border-|logo-text-|color-burger)/.test(n),
	);
	useCatalogRevision();
	const rootStyle =
		typeof document === 'undefined' ? undefined : getComputedStyle(document.documentElement);
	const defaults = Object.fromEntries(
		names.map((name) => [name, rootStyle?.getPropertyValue(name).trim() || '']),
	) as CSSProperties;
	return (
		<section>
			<h1>Themes</h1>
			<p>
				Используйте переключатель Theme в toolbar. Inverted переопределяет только часть переменных и
				не является полной dark theme.
			</p>
			<div style={defaults}>
				{(['default', 'inverted'] as const).map((theme) => (
					<section
						key={theme}
						className={theme === 'inverted' ? 'inverted' : undefined}
						style={{
							padding: 16,
							background: 'var(--background-header)',
							color: 'var(--text-color-header)',
						}}
					>
						<h2>{theme}</h2>
						<p>Поверхность и текст заголовка</p>
						<Icon icon="logoText" aria-label="Логотип" />
						<div style={grid}>
							{names.map((n) => (
								<TokenRow key={n} name={n} kind="text" />
							))}
						</div>
					</section>
				))}
			</div>
		</section>
	);
};
export const Breakpoints = () => {
	const screen = useScreenSize();
	const names = useTokens().filter((n) => /^--container-(width|padding|m-b)/.test(n));
	return (
		<section>
			<h1>Breakpoints</h1>
			<p>Меняйте viewport через панель Storybook. CSS и useScreenSize имеют разные границы.</p>
			<h2>useScreenSize</h2>
			<pre>{JSON.stringify(screen, null, 2)}</pre>
			<p>
				desktop ≥1440; desktopS 1200–1439; laptop 1024–1199; tablet 768–1023; mobile ≤767; mobileM
				≤567; mobileS ≤480 px.
			</p>
			<h2>Глобальный container CSS</h2>
			<p>Границы ≤1439, 1023, 992, 767, 576 px; ширины и отступы — tokens ниже.</p>
			<div style={grid}>
				{names.map((n) => (
					<TokenRow key={n} name={n} kind="text" />
				))}
			</div>
			<div className="container" style={{ background: 'var(--background-block)' }}>
				Реальный .container
			</div>
		</section>
	);
};
