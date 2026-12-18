/** Kleine Statistik-Helfer, die sich wie die entsprechenden R-Funktionen verhalten. */

export const sortiert = (x: number[]) => [...x].sort((a, b) => a - b);
export const mean = (x: number[]) => x.reduce((s, v) => s + v, 0) / x.length;

/** Stichprobenvarianz mit n − 1 (wie var() in R) */
export function variance(x: number[]) {
	if (x.length < 2) return NaN;
	const m = mean(x);
	return x.reduce((s, v) => s + (v - m) ** 2, 0) / (x.length - 1);
}
export const sd = (x: number[]) => Math.sqrt(variance(x));

/** Quantil Typ 7 (Default in R): lineare Interpolation mit h = (n − 1)·α + 1 */
export function quantile(x: number[], alpha: number) {
	const s = sortiert(x);
	const h = (s.length - 1) * alpha + 1;
	const lo = Math.floor(h);
	const frac = h - lo;
	const a = s[lo - 1];
	const b = s[Math.min(lo, s.length - 1)];
	return a + frac * (b - a);
}
/** Quantil Typ 1: Umkehrung der empirischen Verteilungsfunktion, x[⌈nα⌉] */
export function quantileTyp1(x: number[], alpha: number) {
	const s = sortiert(x);
	return s[Math.max(0, Math.ceil(s.length * alpha) - 1)];
}
export const median = (x: number[]) => quantile(x, 0.5);
export const mad = (x: number[]) => {
	const m = median(x);
	return 1.4826 * median(x.map((v) => Math.abs(v - m)));
};
export const iqr = (x: number[]) => quantile(x, 0.75) - quantile(x, 0.25);

export function modus(x: number[]): number[] {
	const h = new Map<number, number>();
	x.forEach((v) => h.set(v, (h.get(v) ?? 0) + 1));
	const max = Math.max(...h.values());
	if (max === 1) return [];
	return [...h.entries()].filter(([, c]) => c === max).map(([v]) => v);
}

/** Ränge mit Durchschnittsrängen bei Bindungen (wie rank() in R) */
export function raenge(x: number[]) {
	const idx = x.map((v, i) => [v, i] as const).sort((a, b) => a[0] - b[0]);
	const r = new Array(x.length);
	for (let i = 0; i < idx.length; ) {
		let j = i;
		while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
		const avg = (i + j) / 2 + 1;
		for (let k = i; k <= j; k++) r[idx[k][1]] = avg;
		i = j + 1;
	}
	return r as number[];
}

export function cov(x: number[], y: number[]) {
	const mx = mean(x);
	const my = mean(y);
	return x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / (x.length - 1);
}
export const pearson = (x: number[], y: number[]) => cov(x, y) / (sd(x) * sd(y));
export const spearman = (x: number[], y: number[]) => pearson(raenge(x), raenge(y));

/** Deterministischer Zufallsgenerator (mulberry32), damit Simulationen reproduzierbar sind */
export function rng(seed: number) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Zahl für die Anzeige runden */
export const r = (v: number, d = 3) => (Number.isFinite(v) ? String(Math.round(v * 10 ** d) / 10 ** d) : '–');
