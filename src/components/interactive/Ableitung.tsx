import { useState } from 'react';
import { Mafs, Coordinates, Plot, Line, MovablePoint, Point, Theme, type vec } from 'mafs';
import Tex, { fmt } from './Tex';

/**
 * Von der Sekante zur Tangente.
 * Punkt x₀ auf dem Graphen ziehen, mit h die Sekante an die Tangente heranführen.
 * Optional f′ und f″ einblenden.
 *
 * <Ableitung client:only="react" start="poly" />
 */
const FUNKTIONEN = {
	x2: {
		label: 'x²',
		tex: 'x^2',
		f: (x: number) => x * x,
		d1: (x: number) => 2 * x,
		d2: () => 2,
		d1tex: '2x',
		d2tex: '2',
		min: -10,
	},
	x3: {
		label: 'x³',
		tex: 'x^3',
		f: (x: number) => x ** 3,
		d1: (x: number) => 3 * x * x,
		d2: (x: number) => 6 * x,
		d1tex: '3x^2',
		d2tex: '6x',
		min: -10,
	},
	poly: {
		label: '(x−1)²(x+2)',
		tex: '(x-1)^2(x+2)',
		f: (x: number) => (x - 1) ** 2 * (x + 2),
		d1: (x: number) => 3 * x * x - 3,
		d2: (x: number) => 6 * x,
		d1tex: '3x^2 - 3',
		d2tex: '6x',
		min: -10,
	},
	sqrt: {
		label: '√x',
		tex: '\\sqrt{x}',
		f: (x: number) => Math.sqrt(x),
		d1: (x: number) => 1 / (2 * Math.sqrt(x)),
		d2: (x: number) => -1 / (4 * x ** 1.5),
		d1tex: '\\frac{1}{2\\sqrt{x}}',
		d2tex: '-\\frac{1}{4\\sqrt{x^3}}',
		min: 0.1,
	},
	sin: {
		label: 'sin(x)',
		tex: '\\sin(x)',
		f: Math.sin,
		d1: Math.cos,
		d2: (x: number) => -Math.sin(x),
		d1tex: '\\cos(x)',
		d2tex: '-\\sin(x)',
		min: -10,
	},
} as const;
type Key = keyof typeof FUNKTIONEN;

export default function Ableitung({ start = 'poly' as Key, x0: startX0 = 2 }) {
	const [key, setKey] = useState<Key>(start);
	const [x0, setX0] = useState(startX0);
	const [h, setH] = useState(1.5);
	const [zeigeD1, setD1] = useState(false);
	const [zeigeD2, setD2] = useState(false);
	const F = FUNKTIONEN[key];

	const x = Math.max(F.min, x0);
	const hh = Math.abs(h) < 1e-9 ? 1e-9 : h;
	const P: vec.Vector2 = [x, F.f(x)];
	const Q: vec.Vector2 = [x + hh, F.f(x + hh)];
	const dq = (Q[1] - P[1]) / hh;
	const m = F.d1(x);

	const wechsel = (k: Key) => {
		setKey(k);
		setX0(k === 'sqrt' ? 1 : k === 'poly' ? 2 : 1);
	};
	const domain: vec.Vector2 = [F.min === -10 ? -10 : 0, 10];

	return (
		<div className="widget not-content">
			<Mafs height={340} viewBox={{ x: [-3, 4], y: [-3, 6] }} preserveAspectRatio={false} zoom={false}>
				<Coordinates.Cartesian />
				<Plot.OfX y={F.f} domain={domain} color={Theme.blue} weight={3} />
				{zeigeD1 && <Plot.OfX y={F.d1} domain={[F.min === -10 ? -10 : 0.02, 10]} color={Theme.green} />}
				{zeigeD2 && <Plot.OfX y={F.d2} domain={[F.min === -10 ? -10 : 0.05, 10]} color={Theme.violet} style="dashed" />}
				<Line.ThroughPoints point1={P} point2={Q} color={Theme.orange} />
				<Line.PointSlope point={P} slope={m} color={Theme.foreground} opacity={0.6} style="dashed" />
				<Point x={Q[0]} y={Q[1]} color={Theme.orange} />
				<MovablePoint
					point={P}
					color={Theme.blue}
					constrain={([px]) => {
						const xc = Math.max(F.min, Math.min(3.8, px));
						return [xc, F.f(xc)];
					}}
					onMove={([px]) => setX0(px)}
				/>
			</Mafs>
			<div className="widget-body">
				<div className="widget-row">
					<label>
						Funktion
						<select value={key} onChange={(e) => wechsel(e.target.value as Key)}>
							{Object.entries(FUNKTIONEN).map(([k, v]) => (
								<option key={k} value={k}>f(x) = {v.label}</option>
							))}
						</select>
					</label>
					<label>
						<Tex>h</Tex>
						<input type="range" min={-2} max={2} step={0.05} value={h} onChange={(e) => setH(parseFloat(e.target.value))} />
						<span className="mono">{fmt(h)}</span>
					</label>
					<button className="ghost" onClick={() => setH(0.01)}>h → 0</button>
				</div>
				<div className="widget-row">
					<label><input type="checkbox" checked={zeigeD1} onChange={(e) => setD1(e.target.checked)} /> <span style={{ color: '#2fb38a' }}>f′ zeigen</span></label>
					<label><input type="checkbox" checked={zeigeD2} onChange={(e) => setD2(e.target.checked)} /> <span style={{ color: '#a66bff' }}>f″ zeigen</span></label>
					{(zeigeD1 || zeigeD2) && (
						<Tex>{`${zeigeD1 ? `f'(x) = ${F.d1tex}` : ''}${zeigeD1 && zeigeD2 ? ',\\quad ' : ''}${zeigeD2 ? `f''(x) = ${F.d2tex}` : ''}`}</Tex>
					)}
				</div>
				<Tex block>{`\\underbrace{\\frac{f(${fmt(x)} + ${fmt(hh)}) - f(${fmt(x)})}{${fmt(hh)}}}_{\\text{Sekante}} = ${fmt(dq, 3)} \\qquad \\underbrace{f'(${fmt(x)})}_{\\text{Tangente}} = ${fmt(m, 3)}`}</Tex>
				<span>
					Tangente: <Tex>{`t(x) = ${fmt(P[1])} ${m < 0 ? '-' : '+'} ${fmt(Math.abs(m))}\\,(x ${x < 0 ? '+' : '-'} ${fmt(Math.abs(x))})`}</Tex>
				</span>
				<p className="hint">
					Ziehe den blauen Punkt <Tex>{'(x_0, f(x_0))'}</Tex>. Die <span style={{ color: '#f0a030' }}>orange Sekante</span> geht durch den zweiten Punkt bei <Tex>{'x_0 + h'}</Tex>. Für <Tex>{'h \\to 0'}</Tex> wird sie zur gestrichelten Tangente.
				</p>
			</div>
		</div>
	);
}
