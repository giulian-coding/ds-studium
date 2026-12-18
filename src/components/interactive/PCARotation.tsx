import { useState } from 'react';
import { Mafs, Coordinates, Point, Line, Theme, type vec } from 'mafs';
import { r } from './stats';

/**
 * PCA-Idee: Achse drehen und die Varianz der Projektionen beobachten.
 * Daten und Winkelkonvention (im Uhrzeigersinn) wie in der Vorlesung (Woche 12).
 *
 * <PCARotation client:only="react" />
 */
const X: vec.Vector2[] = [
	[-1.5, -0.5],
	[-2.0, -1.5],
	[-1.0, 0.0],
	[2.5, 0.5],
	[2.0, 1.5],
];

/** Varianz (n − 1) der Projektionen auf die Richtung mit Winkel φ (im Uhrzeigersinn) */
function varianz(phi: number) {
	const t = (-phi * Math.PI) / 180;
	const u: vec.Vector2 = [Math.cos(t), Math.sin(t)];
	const z = X.map(([a, b]) => a * u[0] + b * u[1]);
	const m = z.reduce((s, v) => s + v, 0) / z.length;
	return z.reduce((s, v) => s + (v - m) ** 2, 0) / (z.length - 1);
}
const KURVE = Array.from({ length: 361 }, (_, i) => varianz(i));
const VMAX = Math.max(...KURVE);
const GESAMT = varianz(0) + varianz(90);

export default function PCARotation() {
	const [phi, setPhi] = useState(0);
	const t = (-phi * Math.PI) / 180;
	const u: vec.Vector2 = [Math.cos(t), Math.sin(t)];
	const proj = X.map(([a, b]) => {
		const s = a * u[0] + b * u[1];
		return { s, p: [s * u[0], s * u[1]] as vec.Vector2 };
	});
	const v = varianz(phi);
	const W = 360;
	const H = 90;

	return (
		<div className="widget not-content">
			<Mafs height={300} viewBox={{ x: [-3.5, 3.5], y: [-2.5, 2.5] }} zoom={false}>
				<Coordinates.Cartesian subdivisions={false} />
				<Line.ThroughPoints point1={[0, 0]} point2={u} color={Theme.blue} weight={3} />
				<Line.ThroughPoints point1={[0, 0]} point2={[-u[1], u[0]]} color={Theme.foreground} opacity={0.25} style="dashed" />
				{X.map((pt, i) => (
					<Line.Segment key={`s${i}`} point1={pt} point2={proj[i].p} color={Theme.orange} opacity={0.6} style="dashed" />
				))}
				{proj.map((p, i) => <Point key={`p${i}`} x={p.p[0]} y={p.p[1]} color={Theme.blue} />)}
				{X.map(([a, b], i) => <Point key={`x${i}`} x={a} y={b} color={Theme.foreground} />)}
			</Mafs>
			<div className="widget-body">
				<div className="widget-row">
					<label>
						Drehwinkel (im Uhrzeigersinn)
						<input type="range" min={0} max={360} step={1} value={phi} onChange={(e) => setPhi(parseInt(e.target.value))} style={{ width: '14rem' }} />
						<span className="mono">{phi}°</span>
					</label>
					<button className="ghost" onClick={() => setPhi(15)}>15°</button>
					<button onClick={() => setPhi(154)}>Maximum (PC1)</button>
				</div>
				<svg viewBox={`0 0 ${W} ${H + 18}`} style={{ width: '100%', maxWidth: 520, height: 'auto' }} role="img" aria-label="Varianz in Abhängigkeit vom Winkel">
					<polyline
						fill="none"
						stroke="var(--box-def)"
						strokeWidth={2}
						points={KURVE.map((val, i) => `${(i / 360) * W},${H - (val / VMAX) * (H - 6)}`).join(' ')}
					/>
					<line x1={(phi / 360) * W} x2={(phi / 360) * W} y1={0} y2={H} stroke="var(--box-aufgabe)" strokeWidth={2} />
					{[0, 90, 180, 270, 360].map((g) => (
						<text key={g} x={(g / 360) * W} y={H + 14} fontSize={10} textAnchor={g === 0 ? 'start' : g === 360 ? 'end' : 'middle'} fill="var(--sl-color-gray-3)">{g}°</text>
					))}
				</svg>
				<div className="widget-row">
					<span>Varianz der Projektionen: <strong className="mono">{r(v, 4)}</strong></span>
					<span>Anteil an der Totalvarianz {r(GESAMT, 3)}: <strong className="mono">{r((100 * v) / GESAMT, 1)} %</strong></span>
				</div>
				<p className="hint">
					Die <span style={{ color: '#4f7cff' }}>blaue Achse</span> ist die neue x-Achse, die blauen Punkte sind die Projektionen. Die Varianz ist am grössten bei ca. 154° bzw. 334° (5.35). Das ist die erste Hauptkomponente, die gestrichelte Senkrechte dazu ist PC2. Die Summe der Varianzen auf zwei senkrechten Achsen ist immer {r(GESAMT, 3)}: Durch die Drehung geht keine Information verloren.
				</p>
			</div>
		</div>
	);
}
