import { useState } from 'react';
import { Mafs, Coordinates, Point, Polygon, Line, Theme } from 'mafs';
import Tex, { fmt } from './Tex';

/**
 * ε-Schlauch um einen (vermuteten) Grenzwert a.
 * Bestimmt das kleinste N₀, ab dem alle Glieder im Schlauch bleiben.
 *
 * <EpsilonSchlauch client:only="react" start="quot" />
 */
const FOLGEN = {
	quot: { label: '(n+1)/n', tex: 'a_n = \\frac{n+1}{n}', f: (n: number) => (n + 1) / n, a: 1, atex: '1', y: [0.4, 2.2] },
	harm: { label: '1/n', tex: 'a_n = \\frac{1}{n}', f: (n: number) => 1 / n, a: 0, atex: '0', y: [-0.6, 1.2] },
	alt: { label: '(−1)ⁿ/n', tex: 'a_n = \\frac{(-1)^n}{n}', f: (n: number) => (-1) ** n / n, a: 0, atex: '0', y: [-1.2, 1.2] },
	euler: { label: '(1 + 1/n)ⁿ', tex: 'a_n = \\left(1 + \\frac{1}{n}\\right)^n', f: (n: number) => (1 + 1 / n) ** n, a: Math.E, atex: 'e \\approx 2.718', y: [1.6, 3.2] },
	grandi: { label: '(−1)ⁿ (divergent)', tex: 'a_n = (-1)^n', f: (n: number) => (-1) ** n, a: 1, atex: '1 \\;(\\text{Kandidat})', y: [-1.6, 1.8] },
} as const;
type Key = keyof typeof FOLGEN;
const SICHTBAR = 40;
const PRUEFEN_BIS = 20000;

export default function EpsilonSchlauch({ start = 'quot' as Key }) {
	const [key, setKey] = useState<Key>(start);
	const [logEps, setLogEps] = useState(-1); // ε = 10^logEps
	const F = FOLGEN[key];
	const eps = 10 ** logEps;

	// kleinstes N₀, sodass |aₙ − a| < ε für alle n ≥ N₀ (numerisch bis PRUEFEN_BIS)
	let letzterAusreisser = 0;
	for (let n = 1; n <= PRUEFEN_BIS; n++) if (Math.abs(F.f(n) - F.a) >= eps) letzterAusreisser = n;
	const existiert = letzterAusreisser < PRUEFEN_BIS - 10;
	const N0 = letzterAusreisser + 1;

	return (
		<div className="widget not-content">
			<Mafs height={300} viewBox={{ x: [-1, SICHTBAR + 1], y: F.y as unknown as [number, number] }} preserveAspectRatio={false} zoom={false}>
				<Coordinates.Cartesian xAxis={{ lines: 5 }} yAxis={{ lines: 0.5 }} />
				<Polygon points={[[0, F.a - eps], [SICHTBAR + 5, F.a - eps], [SICHTBAR + 5, F.a + eps], [0, F.a + eps]]} color={Theme.green} fillOpacity={0.15} strokeOpacity={0.6} />
				<Line.ThroughPoints point1={[0, F.a]} point2={[1, F.a]} color={Theme.green} style="dashed" opacity={0.7} />
				{existiert && N0 <= SICHTBAR && <Line.Segment point1={[N0, F.y[0]]} point2={[N0, F.y[1]]} color={Theme.foreground} opacity={0.4} style="dashed" />}
				{Array.from({ length: SICHTBAR }, (_, i) => i + 1).map((n) => (
					<Point key={n} x={n} y={F.f(n)} color={Math.abs(F.f(n) - F.a) < eps ? Theme.green : Theme.orange} />
				))}
			</Mafs>
			<div className="widget-body">
				<div className="widget-row">
					<label>
						Folge
						<select value={key} onChange={(e) => setKey(e.target.value as Key)}>
							{Object.entries(FOLGEN).map(([k, v]) => (
								<option key={k} value={k}>{v.label}</option>
							))}
						</select>
					</label>
					<label>
						<Tex>\varepsilon</Tex>
						<input type="range" min={-3} max={0} step={0.05} value={logEps} onChange={(e) => setLogEps(parseFloat(e.target.value))} />
						<span className="mono">{fmt(eps, 4)}</span>
					</label>
				</div>
				<Tex block>{`${F.tex}, \\qquad a = ${F.atex}, \\qquad |a_n - a| < ${fmt(eps, 4)}`}</Tex>
				{existiert ? (
					<span className="feedback-ok">
						Ab <Tex>{`N_0 = ${N0}`}</Tex> liegen alle Glieder im Schlauch.{N0 > SICHTBAR && ' (Liegt ausserhalb des sichtbaren Bereichs.)'}
					</span>
				) : (
					<span className="feedback-no">
						Es gibt kein <Tex>{'N_0'}</Tex>: Es springen immer wieder Glieder aus dem Schlauch. <Tex>a</Tex> ist also kein Grenzwert.
					</span>
				)}
				<p className="hint">
					Verkleinere <Tex>\varepsilon</Tex>: Bei einer konvergenten Folge findet man trotzdem immer ein (grösseres) <Tex>{'N_0'}</Tex>.{' '}
					<span style={{ color: '#2fb38a' }}>Grün</span> = im Schlauch, <span style={{ color: '#f0a030' }}>orange</span> = draussen.
				</p>
			</div>
		</div>
	);
}
