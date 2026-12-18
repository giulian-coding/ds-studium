import { useState } from 'react';
import { Mafs, Coordinates, Plot, Polygon, Theme, type vec } from 'mafs';
import Tex, { fmt } from './Tex';

/**
 * Riemannsumme: Fläche unter f auf [a, b] mit n Rechtecken annähern.
 * Zwischenstelle ξᵢ links, Mitte oder rechts. Vergleicht Rₙ mit dem exakten Integral F(b) − F(a).
 *
 * <Riemann client:only="react" start="x2" a={0} b={2} />
 */
const FUNKTIONEN = {
	x2: { label: 'x²', tex: 'x^2', f: (x: number) => x * x, F: (x: number) => x ** 3 / 3, y: [-1, 5] },
	parabel: { label: '4 − x²', tex: '4 - x^2', f: (x: number) => 4 - x * x, F: (x: number) => 4 * x - x ** 3 / 3, y: [-3, 5] },
	x3: { label: 'x³', tex: 'x^3', f: (x: number) => x ** 3, F: (x: number) => x ** 4 / 4, y: [-4, 4] },
	v: { label: 't(t − 3)', tex: 't(t-3)', f: (x: number) => x * (x - 3), F: (x: number) => x ** 3 / 3 - 1.5 * x * x, y: [-3, 10] },
	sin: { label: 'sin(x)', tex: '\\sin(x)', f: Math.sin, F: (x: number) => -Math.cos(x), y: [-1.5, 1.5] },
} as const;
type Key = keyof typeof FUNKTIONEN;
type Modus = 'links' | 'mitte' | 'rechts';

export default function Riemann({ start = 'x2' as Key, a: startA = 0, b: startB = 2, n: startN = 4 }) {
	const [key, setKey] = useState<Key>(start);
	const [a, setA] = useState(startA);
	const [b, setB] = useState(startB);
	const [n, setN] = useState(startN);
	const [modus, setModus] = useState<Modus>('links');
	const { f, F, y } = FUNKTIONEN[key];

	const lo = Math.min(a, b);
	const hi = Math.max(a, b);
	const dx = (hi - lo) / n;
	const off = { links: 0, mitte: 0.5, rechts: 1 }[modus];
	const rechtecke = Array.from({ length: n }, (_, i) => {
		const x0 = lo + i * dx;
		const xi = x0 + off * dx;
		return { x0, x1: x0 + dx, h: f(xi) };
	});
	const Rn = rechtecke.reduce((s, r) => s + r.h * dx, 0);
	const exakt = F(hi) - F(lo);

	return (
		<div className="widget not-content">
			<Mafs height={320} viewBox={{ x: [-3.5, 5.5], y: y as unknown as vec.Vector2 }} preserveAspectRatio={false} zoom={false}>
				<Coordinates.Cartesian />
				{rechtecke.map((r, i) => (
					<Polygon
						key={i}
						points={[[r.x0, 0], [r.x1, 0], [r.x1, r.h], [r.x0, r.h]]}
						color={r.h >= 0 ? Theme.green : Theme.red}
						fillOpacity={0.25}
						weight={n > 60 ? 0.5 : 1.5}
					/>
				))}
				<Plot.OfX y={f} color={Theme.blue} weight={3} />
			</Mafs>
			<div className="widget-body">
				<div className="widget-row">
					<label>
						Funktion
						<select value={key} onChange={(e) => setKey(e.target.value as Key)}>
							{Object.entries(FUNKTIONEN).map(([k, v]) => (
								<option key={k} value={k}>f(x) = {v.label}</option>
							))}
						</select>
					</label>
					<label>
						Zwischenstelle <Tex>{'\\xi_i'}</Tex>
						<select value={modus} onChange={(e) => setModus(e.target.value as Modus)}>
							<option value="links">links (Untersumme bei steigendem f)</option>
							<option value="mitte">Mitte</option>
							<option value="rechts">rechts</option>
						</select>
					</label>
				</div>
				<div className="widget-row">
					<label><Tex>a</Tex><input type="range" min={-3} max={5} step={0.5} value={a} onChange={(e) => setA(parseFloat(e.target.value))} /><span className="mono">{fmt(a)}</span></label>
					<label><Tex>b</Tex><input type="range" min={-3} max={5} step={0.5} value={b} onChange={(e) => setB(parseFloat(e.target.value))} /><span className="mono">{fmt(b)}</span></label>
					<label><Tex>n</Tex><input type="range" min={1} max={100} step={1} value={n} onChange={(e) => setN(parseInt(e.target.value))} /><span className="mono">{n}</span></label>
				</div>
				<Tex block>{`R_{${n}} = \\sum_{i=1}^{${n}} f(\\xi_i)\\,\\Delta x = ${fmt(Rn, 4)} \\qquad \\int_{${fmt(lo)}}^{${fmt(hi)}} ${FUNKTIONEN[key].tex}\\,dx = ${fmt(exakt, 4)} \\qquad \\text{Fehler: } ${fmt(Math.abs(Rn - exakt), 4)}`}</Tex>
				<p className="hint">
					<span style={{ color: '#2fb38a' }}>Grüne</span> Rechtecke zählen positiv, <span style={{ color: '#e5534b' }}>rote</span> (unter der x-Achse) negativ. Erhöhe <Tex>n</Tex> und beobachte, wie der Fehler gegen 0 geht, egal welche Zwischenstelle du wählst.
				</p>
			</div>
		</div>
	);
}
