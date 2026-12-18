import katex from 'katex';

/** Rendert einen LaTeX-String in React-Komponenten (inline oder als Block). */
export default function Tex({ children, block = false }: { children: string; block?: boolean }) {
	const html = katex.renderToString(children, { displayMode: block, throwOnError: false });
	return block ? <div dangerouslySetInnerHTML={{ __html: html }} /> : <span dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Zahl hübsch formatieren: 2 → "2", 0.5 → "0.5", -1.25 → "-1.25" */
export function fmt(n: number, digits = 2): string {
	const r = Math.round(n * 10 ** digits) / 10 ** digits;
	return Object.is(r, -0) ? '0' : String(r);
}

/** Polynom-Koeffizienten [a0, a1, …, an] → LaTeX, z. B. "2x^{3} - 6x - 4" */
export function polyTex(coeffs: number[], v = 'x'): string {
	const parts: string[] = [];
	for (let k = coeffs.length - 1; k >= 0; k--) {
		const c = Math.round(coeffs[k] * 1000) / 1000;
		if (c === 0) continue;
		const abs = Math.abs(c);
		const sign = c < 0 ? '-' : parts.length ? '+' : '';
		const coef = abs === 1 && k > 0 ? '' : fmt(abs, 3);
		const pow = k === 0 ? '' : k === 1 ? v : `${v}^{${k}}`;
		parts.push(`${sign} ${coef}${pow}`.trim());
	}
	return parts.length ? parts.join(' ').replace(/^\+ /, '') : '0';
}
