import { useState } from 'react';
import { Mafs, Coordinates, Plot, Theme } from 'mafs';
import Tex, { fmt } from './Tex';

/**
 * Funktionsgraphen transformieren: y = c · f(a·x + b) + d
 * Grau = Originalfunktion, Blau = transformierte Funktion.
 */
const BASIS = {
	'x^2': { label: 'x²', f: (x: number) => x * x },
	'x^3': { label: 'x³', f: (x: number) => x ** 3 },
	sin: { label: 'sin(x)', f: Math.sin },
	abs: { label: '|x|', f: Math.abs },
} as const;
type BasisKey = keyof typeof BASIS;

function Slider(props: { label: string; value: number; set: (v: number) => void; min: number; max: number; step?: number }) {
	return (
		<label>
			<Tex>{props.label}</Tex>
			<input
				type="range"
				min={props.min}
				max={props.max}
				step={props.step ?? 0.25}
				value={props.value}
				onChange={(e) => props.set(parseFloat(e.target.value))}
			/>
			<span className="mono">{fmt(props.value)}</span>
		</label>
	);
}

export default function Transformation({ start = 'x^2' as BasisKey }) {
	const [basis, setBasis] = useState<BasisKey>(start);
	const [a, setA] = useState(1);
	const [b, setB] = useState(0);
	const [c, setC] = useState(1);
	const [d, setD] = useState(0);
	const { f } = BASIS[basis];

	const aTex = a === 1 ? '' : a === -1 ? '-' : fmt(a);
	const inner = `${aTex}x${b === 0 ? '' : b > 0 ? ` + ${fmt(b)}` : ` - ${fmt(-b)}`}`;
	const arg = inner === 'x' ? 'x' : basis === 'sin' || basis === 'abs' ? inner : `(${inner})`;
	const fTex = { 'x^2': `${arg}^2`, 'x^3': `${arg}^3`, sin: `\\sin(${arg})`, abs: `|${arg}|` }[basis];
	const cTex = c === 1 ? '' : c === -1 ? '-' : `${fmt(c)} \\cdot `;
	const formel = `y = ${cTex}${fTex}${d === 0 ? '' : d > 0 ? ` + ${fmt(d)}` : ` - ${fmt(-d)}`}`;

	const reset = () => { setA(1); setB(0); setC(1); setD(0); };

	return (
		<div className="widget not-content">
			<Mafs height={320} viewBox={{ x: [-6, 6], y: [-4, 4] }} preserveAspectRatio={false} zoom={false}>
				<Coordinates.Cartesian />
				<Plot.OfX y={f} color={Theme.foreground} opacity={0.3} />
				<Plot.OfX y={(x) => c * f(a * x + b) + d} color={Theme.blue} weight={3} />
			</Mafs>
			<div className="widget-body">
				<div className="widget-row">
					<label>
						Grundfunktion
						<select value={basis} onChange={(e) => setBasis(e.target.value as BasisKey)}>
							{Object.entries(BASIS).map(([k, v]) => (
								<option key={k} value={k}>f(x) = {v.label}</option>
							))}
						</select>
					</label>
					<Tex>{formel}</Tex>
					<button className="ghost" onClick={reset}>Zurücksetzen</button>
				</div>
				<div className="widget-row">
					<Slider label="a" value={a} set={setA} min={-3} max={3} />
					<Slider label="b" value={b} set={setB} min={-4} max={4} step={0.5} />
					<Slider label="c" value={c} set={setC} min={-3} max={3} />
					<Slider label="d" value={d} set={setD} min={-3} max={3} step={0.5} />
				</div>
				<p className="hint">
					a, b wirken <strong>innen</strong> (x-Richtung, „umgekehrt“: b &gt; 0 schiebt nach links) · c, d wirken <strong>aussen</strong> (y-Richtung, „wie erwartet“).
				</p>
			</div>
		</div>
	);
}
