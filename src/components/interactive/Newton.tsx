import { useState } from 'react';
import { Mafs, Coordinates, Plot, Line, Point, MovablePoint, Theme, type vec } from 'mafs';
import Tex, { fmt } from './Tex';

/**
 * Newton-Verfahren Schritt für Schritt: Tangente im Punkt x_n schneidet die x-Achse bei x_{n+1}.
 * Funktionen aus den Semesterendprüfungen.
 *
 * <Newton client:only="react" start="hs25" />
 */
const FUNKTIONEN = {
	hs25: { label: 'ln(x) + x − 2  (HS25)', tex: 'h(x)=\\ln x + x - 2', f: (x: number) => Math.log(x) + x - 2, d: (x: number) => 1 / x + 1, x0: 1, view: [0.2, 3.2, -2, 1.5], min: 0.05 },
	hs23: { label: '2e^(−0.5x²) − 1  (HS23)', tex: 'f(x)=2e^{-0.5x^2}-1', f: (x: number) => 2 * Math.exp(-0.5 * x * x) - 1, d: (x: number) => -2 * x * Math.exp(-0.5 * x * x), x0: 1, view: [-0.5, 3, -1.2, 1.3], min: -10 },
	hs24: { label: 'sin(x) − cos(x)  (HS24)', tex: 'h(x)=\\sin x - \\cos x', f: (x: number) => Math.sin(x) - Math.cos(x), d: (x: number) => Math.cos(x) + Math.sin(x), x0: Math.PI / 6, view: [-0.5, 2.5, -1.5, 1.5], min: -10 },
	hs22: { label: 'x + x·cos(x) − 1  (HS22)', tex: 'f(x)=x + x\\cos x - 1', f: (x: number) => x + x * Math.cos(x) - 1, d: (x: number) => 1 + Math.cos(x) - x * Math.sin(x), x0: 0, view: [-0.5, 2, -1.5, 1.5], min: -10 },
	kubisch: { label: 'x³ − 2x − 5', tex: 'f(x)=x^3-2x-5', f: (x: number) => x ** 3 - 2 * x - 5, d: (x: number) => 3 * x * x - 2, x0: 2, view: [0, 3.2, -8, 12], min: -10 },
	sinln: { label: 'sin(x) − x·ln(x)  (Folien W13)', tex: 'h(x)=\\sin x - x\\ln x', f: (x: number) => Math.sin(x) - x * Math.log(x), d: (x: number) => Math.cos(x) - Math.log(x) - 1, x0: 2, view: [0.2, 3, -2, 1.5], min: 0.05 },
} as const;
type Key = keyof typeof FUNKTIONEN;

export default function Newton({ start = 'hs25' as Key }) {
	const [key, setKey] = useState<Key>(start);
	const [x0, setX0] = useState<number>(FUNKTIONEN[start].x0);
	const [schritte, setSchritte] = useState(1);
	const F = FUNKTIONEN[key];
	const [xmin, xmax, ymin, ymax] = F.view;

	const xs: number[] = [x0];
	for (let i = 0; i < schritte; i++) {
		const x = xs[i];
		const dx = F.d(x);
		if (!Number.isFinite(dx) || Math.abs(dx) < 1e-12 || x < F.min) break;
		xs.push(x - F.f(x) / dx);
	}

	const wechsel = (k: Key) => {
		setKey(k);
		setX0(FUNKTIONEN[k].x0);
		setSchritte(1);
	};

	return (
		<div className="widget not-content">
			<Mafs height={320} viewBox={{ x: [xmin, xmax], y: [ymin, ymax] }} preserveAspectRatio={false} zoom={false}>
				<Coordinates.Cartesian subdivisions={false} />
				<Plot.OfX y={F.f} domain={[Math.max(xmin, F.min), xmax]} color={Theme.blue} weight={3} />
				{xs.slice(0, -1).map((x, i) => {
					const P: vec.Vector2 = [x, F.f(x)];
					const N: vec.Vector2 = [xs[i + 1], 0];
					return (
						<g key={i}>
							<Line.Segment point1={[x, 0]} point2={P} color={Theme.foreground} opacity={0.35} style="dashed" />
							<Line.ThroughPoints point1={P} point2={N} color={Theme.orange} opacity={i === xs.length - 2 ? 1 : 0.35} />
							<Point x={N[0]} y={0} color={Theme.orange} />
						</g>
					);
				})}
				<MovablePoint
					point={[x0, 0]}
					color={Theme.green}
					constrain={([x]) => [Math.min(xmax, Math.max(Math.max(xmin, F.min), x)), 0]}
					onMove={([x]) => setX0(x)}
				/>
			</Mafs>
			<div className="widget-body">
				<div className="widget-row">
					<label>
						Funktion
						<select value={key} onChange={(e) => wechsel(e.target.value as Key)}>
							{Object.entries(FUNKTIONEN).map(([k, v]) => (
								<option key={k} value={k}>{v.label}</option>
							))}
						</select>
					</label>
					<button onClick={() => setSchritte((s) => Math.min(s + 1, 8))}>Nächster Schritt</button>
					<button className="ghost" onClick={() => setSchritte(1)}>Zurück auf 1 Schritt</button>
					<button className="ghost" onClick={() => { setX0(F.x0); setSchritte(1); }}>Startwert der Prüfung</button>
				</div>
				<Tex block>{`${F.tex},\\qquad x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}`}</Tex>
				<table style={{ fontSize: '0.88rem', margin: 0 }}>
					<thead><tr><th>n</th><th>x_n</th><th>f(x_n)</th><th>f′(x_n)</th></tr></thead>
					<tbody>
						{xs.map((x, i) => (
							<tr key={i}>
								<td>{i}</td>
								<td className="mono">{x.toFixed(6)}</td>
								<td className="mono">{fmt(F.f(x), 6)}</td>
								<td className="mono">{fmt(F.d(x), 6)}</td>
							</tr>
						))}
					</tbody>
				</table>
				<p className="hint">
					Ziehe den <span style={{ color: '#2fb38a' }}>grünen Startwert</span> <Tex>{'x_0'}</Tex>. Die <span style={{ color: '#f0a030' }}>orange Tangente</span> in <Tex>{'(x_n, f(x_n))'}</Tex> schneidet die x-Achse bei <Tex>{'x_{n+1}'}</Tex>. Liegt <Tex>{'x_0'}</Tex> nahe bei einer Stelle mit <Tex>{"f'(x)\\approx 0"}</Tex>, springt das Verfahren weit weg.
				</p>
			</div>
		</div>
	);
}
