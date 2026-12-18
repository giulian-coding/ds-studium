import { useMemo, useState } from 'react';
import Tex from './Tex';

/**
 * Gauss- bzw. Gauss-Jordan-Verfahren Schritt für Schritt mit exakten Brüchen.
 * Eingabe: eine Zeile pro Gleichung, rechte Seite nach "|", z. B. "1 2 -1 | 3".
 * Ohne "|" wird die Matrix allein umgeformt (z. B. für den Rang).
 * Mit Option "Inverse" wird (A | I) aufgestellt.
 *
 * <Gauss client:only="react" start="1 1 1 | 6\n2 -1 1 | 3\n1 2 -1 | 2" />
 */

// ---------- exakte Brüche ----------
type Q = { n: number; d: number };
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const q = (n: number, d = 1): Q => {
	if (d === 0) throw new Error('Division durch 0');
	const g = gcd(n, d) || 1;
	const s = d < 0 ? -1 : 1;
	return { n: (s * n) / g, d: (s * d) / g };
};
const add = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a: Q, b: Q) => q(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
const div = (a: Q, b: Q) => q(a.n * b.d, a.d * b.n);
const isZero = (a: Q) => a.n === 0;
const isOne = (a: Q) => a.n === a.d;
const tex = (a: Q) => (a.d === 1 ? String(a.n) : `${a.n < 0 ? '-' : ''}\\tfrac{${Math.abs(a.n)}}{${a.d}}`);
const txt = (a: Q) => (a.d === 1 ? String(a.n) : `${a.n}/${a.d}`);

function parseZahl(t: string): Q {
	t = t.replace(',', '.');
	if (t.includes('/')) {
		const [a, b] = t.split('/');
		return div(parseZahl(a), parseZahl(b));
	}
	if (t.includes('.')) {
		const nach = t.split('.')[1].length;
		return q(Math.round(Number(t) * 10 ** nach), 10 ** nach);
	}
	const v = Number(t);
	if (!Number.isInteger(v)) throw new Error(`„${t}“ ist keine Zahl`);
	return q(v);
}

type Schritt = { op: string; M: Q[][] };

function matTex(M: Q[][], trenn: number | null) {
	const cols = M[0].length;
	const spec = Array.from({ length: cols }, (_, j) => (trenn !== null && j === trenn ? '|c' : 'c')).join('');
	const body = M.map((r) => r.map(tex).join(' & ')).join(' \\\\ ');
	return `\\left(\\begin{array}{${spec}} ${body} \\end{array}\\right)`;
}

function gauss(M0: Q[][], nVar: number, reduziert: boolean): { schritte: Schritt[]; M: Q[][]; pivots: number[] } {
	const M = M0.map((r) => r.slice());
	const schritte: Schritt[] = [];
	const rows = M.length;
	const pivots: number[] = [];
	let r = 0;
	for (let c = 0; c < nVar && r < rows; c++) {
		let p = r;
		while (p < rows && isZero(M[p][c])) p++;
		if (p === rows) continue;
		if (p !== r) {
			[M[p], M[r]] = [M[r], M[p]];
			schritte.push({ op: `Z_{${r + 1}} \\leftrightarrow Z_{${p + 1}}`, M: M.map((x) => x.slice()) });
		}
		if (reduziert && !isOne(M[r][c])) {
			const f = M[r][c];
			M[r] = M[r].map((v) => div(v, f));
			schritte.push({ op: `Z_{${r + 1}} \\leftarrow Z_{${r + 1}} : ${f.n < 0 || f.d !== 1 ? `(${tex(f)})` : tex(f)}`, M: M.map((x) => x.slice()) });
		}
		const ops: string[] = [];
		for (let i = reduziert ? 0 : r + 1; i < rows; i++) {
			if (i === r || isZero(M[i][c])) continue;
			const f = div(M[i][c], M[r][c]);
			M[i] = M[i].map((v, j) => sub(v, mul(f, M[r][j])));
			const absF = q(Math.abs(f.n), f.d);
			const fT = isOne(absF) ? '' : `${tex(absF)}\\cdot `;
			ops.push(`Z_{${i + 1}} \\leftarrow Z_{${i + 1}} ${f.n < 0 ? '+' : '-'} ${fT}Z_{${r + 1}}`);
		}
		if (ops.length) schritte.push({ op: ops.join(',\\ \\ '), M: M.map((x) => x.slice()) });
		pivots.push(c);
		r++;
	}
	return { schritte, M, pivots };
}

const BEISPIELE: Record<string, string> = {
	eindeutig: '1 1 1 | 6\n2 -1 1 | 3\n1 2 -1 | 2',
	unendlich: '1 2 -1 | 1\n2 4 1 | 5\n3 6 0 | 6',
	keine: '1 1 2 | 3\n2 3 1 | 4\n3 4 3 | 8',
	inverse: '2 1 1\n1 3 2\n1 0 0',
};

export default function Gauss({ start = BEISPIELE.eindeutig, inv = false }) {
	const [eingabe, setEingabe] = useState(start);
	const [reduziert, setReduziert] = useState(true);
	const [inverse, setInverse] = useState(inv);
	const [sichtbar, setSichtbar] = useState(99);

	type Ergebnis = { fehler: ''; M0: Q[][]; trenn: number | null; n: number; m: number; hatRS: boolean; schritte: Schritt[]; M: Q[][]; pivots: number[] };
	const res = useMemo((): Ergebnis | { fehler: string } => {
		try {
			const zeilen = eingabe.split('\n').map((z) => z.trim()).filter(Boolean);
			const hatRS = zeilen.some((z) => z.includes('|'));
			const A: Q[][] = [];
			const b: Q[][] = [];
			for (const z of zeilen) {
				const [l, rr] = z.split('|');
				A.push(l.trim().split(/[\s;]+/).filter(Boolean).map(parseZahl));
				if (hatRS) b.push((rr ?? '0').trim().split(/[\s;]+/).filter(Boolean).map(parseZahl));
			}
			const n = A[0].length;
			if (A.some((r) => r.length !== n)) throw new Error('Alle Zeilen brauchen gleich viele Einträge');
			let M: Q[][];
			let trenn: number | null = null;
			if (inverse) {
				if (A.length !== n) throw new Error('Für die Inverse muss A quadratisch sein');
				M = A.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => q(i === j ? 1 : 0))]);
				trenn = n;
			} else if (hatRS) {
				M = A.map((r, i) => [...r, ...b[i]]);
				trenn = n;
			} else M = A.map((r) => r.slice());
			const g = gauss(M, n, reduziert || inverse);
			return { M0: M, trenn, n, m: A.length, hatRS: hatRS && !inverse, ...g, fehler: '' as const };
		} catch (e) {
			return { fehler: (e as Error).message || 'Ungültige Eingabe' };
		}
	}, [eingabe, reduziert, inverse]);

	if (res.fehler) {
		return (
			<div className="widget not-content"><div className="widget-body">
				<textarea value={eingabe} onChange={(e) => setEingabe(e.target.value)} rows={4} style={{ width: '100%', fontFamily: 'var(--sl-font-mono)' }} />
				<span className="feedback-no">{res.fehler}</span>
			</div></div>
		);
	}
	const r = res as Ergebnis;
	const rang = r.pivots.length;
	const sch = r.schritte.slice(0, sichtbar);

	// Auswertung
	let fazit: React.ReactNode = null;
	if (inverse) {
		if (rang < r.n) fazit = <span className="feedback-no">rang(A) = {rang} &lt; {r.n}: A ist nicht invertierbar.</span>;
		else {
			const Ainv = r.M.map((row) => row.slice(r.n));
			fazit = <span className="feedback-ok">rang(A) = {r.n} ⇒ invertierbar: <Tex>{`A^{-1} = ${matTex(Ainv, null)}`}</Tex></span>;
		}
	} else if (r.hatRS) {
		const rangErw = r.M.filter((row) => row.some((v) => !isZero(v))).length;
		if (rangErw > rang) fazit = <span className="feedback-no">rang(A) = {rang} &lt; rang(A|b) = {rangErw}: Widerspruch 0 = c ≠ 0, <strong>keine Lösung</strong>.</span>;
		else if (rang === r.n) {
			const loes = reduziert ? r.M.slice(0, r.n).map((row, i) => `x_{${i + 1}} = ${tex(row[r.n])}`).join(',\\ ') : '';
			fazit = <span className="feedback-ok">rang(A) = rang(A|b) = n = {r.n}: <strong>genau eine Lösung</strong>{loes && <> <Tex>{loes}</Tex></>}</span>;
		} else {
			const frei = Array.from({ length: r.n }, (_, j) => j).filter((j) => !r.pivots.includes(j));
			fazit = <span className="hint" style={{ color: 'var(--sl-color-white)' }}>rang(A) = rang(A|b) = {rang} &lt; n = {r.n}: <strong>unendlich viele Lösungen</strong>, {r.n - rang} freie Variable(n): <Tex>{frei.map((j) => `x_{${j + 1}}`).join(', ')}</Tex></span>;
		}
	} else fazit = <span>rang = {rang} (Anzahl Nicht-Nullzeilen in der Zeilenstufenform)</span>;

	return (
		<div className="widget not-content">
			<div className="widget-body">
				<label style={{ display: 'grid', gap: '0.3rem' }}>
					Matrix (eine Zeile pro Gleichung, rechte Seite nach <code>|</code>, Brüche wie <code>1/2</code> erlaubt)
					<textarea value={eingabe} onChange={(e) => { setEingabe(e.target.value); setSichtbar(99); }} rows={4} style={{ width: '100%', fontFamily: 'var(--sl-font-mono)' }} />
				</label>
				<div className="widget-row">
					{Object.entries(BEISPIELE).map(([k, v]) => (
						<button key={k} className="ghost" onClick={() => { setEingabe(v); setInverse(k === 'inverse'); setSichtbar(99); }}>{k}</button>
					))}
				</div>
				<div className="widget-row">
					<label><input type="checkbox" checked={reduziert || inverse} disabled={inverse} onChange={(e) => setReduziert(e.target.checked)} /> reduzierte Zeilenstufenform (Gauss-Jordan)</label>
					<label><input type="checkbox" checked={inverse} onChange={(e) => setInverse(e.target.checked)} /> Inverse über <Tex>{'(A \\mid I)'}</Tex></label>
				</div>
				<Tex block>{matTex(r.M0, r.trenn)}</Tex>
				{sch.map((s, i) => (
					<div key={i} style={{ borderLeft: '3px solid var(--sl-color-accent)', paddingLeft: '0.8rem' }}>
						<Tex block>{`\\xrightarrow{${s.op}}\\quad ${matTex(s.M, r.trenn)}`}</Tex>
					</div>
				))}
				<div className="widget-row">
					<button className="ghost" onClick={() => setSichtbar(0)}>Zurück auf Start</button>
					<button onClick={() => setSichtbar((v) => Math.min(v === 99 ? r.schritte.length : v + 1, r.schritte.length))} disabled={sichtbar >= r.schritte.length}>Nächster Schritt</button>
					<button className="ghost" onClick={() => setSichtbar(99)}>Alle Schritte</button>
					<span className="hint">{Math.min(sichtbar, r.schritte.length)}/{r.schritte.length} Schritte</span>
				</div>
				{sichtbar >= r.schritte.length && fazit}
				<p className="hint">Rechne zuerst selbst und klicke dann Schritt für Schritt zur Kontrolle. Pivot ist jeweils das erste Element ≠ 0 der Spalte (nötigenfalls mit Zeilentausch). Alle Rechnungen sind exakt (Brüche, {txt(q(1, 3))} statt 0.333).</p>
			</div>
		</div>
	);
}
