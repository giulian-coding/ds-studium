import { useState } from 'react';
import { Mafs, Coordinates, Point, Line, Theme } from 'mafs';
import Tex, { fmt } from './Tex';

/**
 * Arithmetische bzw. geometrische Folge aₖ (orange) und zugehörige Reihe sₙ (blau).
 *
 * <Folge client:only="react" typ="arithmetisch" a0={3} d={5} />
 * <Folge client:only="react" typ="geometrisch" a0={16} q={0.75} />
 */
type Typ = 'arithmetisch' | 'geometrisch';
const N = 15;

/** "schöne" Schrittweite fürs Gitter */
function schritt(spanne: number) {
	const roh = spanne / 6;
	const p = 10 ** Math.floor(Math.log10(roh));
	return [1, 2, 5, 10].map((m) => m * p).find((s) => s >= roh) ?? p * 10;
}

export default function Folge({ typ: startTyp = 'arithmetisch' as Typ, a0: startA0 = 3, d: startD = 5, q: startQ = 0.75 }) {
	const [typ, setTyp] = useState<Typ>(startTyp);
	const [a0, setA0] = useState(startA0);
	const [d, setD] = useState(startD);
	const [q, setQ] = useState(startQ);
	const [zeigeReihe, setReihe] = useState(true);

	const a = Array.from({ length: N }, (_, k) => (typ === 'arithmetisch' ? a0 + k * d : a0 * q ** k));
	const s = a.reduce<number[]>((acc, v) => [...acc, (acc.at(-1) ?? 0) + v], []);
	const konvergent = typ === 'geometrisch' && Math.abs(q) < 1;
	const limes = a0 / (1 - q);

	// sichtbaren Bereich aus den Werten bestimmen (extrem grosse Werte abschneiden)
	const werte = [...a, ...(zeigeReihe ? s : []), 0, ...(konvergent && zeigeReihe ? [limes] : [])].filter((v) => Math.abs(v) < 1e4);
	let yMin = Math.min(...werte);
	let yMax = Math.max(...werte);
	const pad = Math.max((yMax - yMin) * 0.1, 1);
	yMin -= pad;
	yMax += pad;
	const st = schritt(yMax - yMin);

	const anzeige = (v: number) => (Math.abs(v) >= 1e5 ? v.toExponential(2) : fmt(v, 3));
	const explizit =
		typ === 'arithmetisch'
			? `a_k = ${fmt(a0)} ${d < 0 ? '-' : '+'} ${fmt(Math.abs(d))}\\,k`
			: `a_k = ${fmt(a0)} \\cdot ${q < 0 ? `(${fmt(q)})` : fmt(q)}^k`;
	const reihe =
		typ === 'arithmetisch'
			? `s_n = (n+1)\\left(${fmt(a0)} + \\tfrac{n \\cdot ${d < 0 ? `(${fmt(d)})` : fmt(d)}}{2}\\right)`
			: q === 1
				? `s_n = (n+1)\\cdot ${fmt(a0)}`
				: `s_n = ${fmt(a0)}\\cdot\\frac{1 - ${q < 0 ? `(${fmt(q)})` : fmt(q)}^{n+1}}{1 - ${q < 0 ? `(${fmt(q)})` : fmt(q)}}`;

	return (
		<div className="widget not-content">
			<Mafs height={320} viewBox={{ x: [-1, N], y: [yMin, yMax] }} preserveAspectRatio={false} zoom={false}>
				<Coordinates.Cartesian xAxis={{ lines: 1 }} yAxis={{ lines: st, subdivisions: false }} />
				{konvergent && zeigeReihe && <Line.ThroughPoints point1={[0, limes]} point2={[1, limes]} color={Theme.blue} style="dashed" opacity={0.6} />}
				{zeigeReihe && s.map((v, k) => <Point key={`s${k}`} x={k} y={v} color={Theme.blue} />)}
				{a.map((v, k) => <Point key={`a${k}`} x={k} y={v} color={Theme.orange} />)}
			</Mafs>
			<div className="widget-body">
				<div className="widget-row">
					<label>
						Typ
						<select value={typ} onChange={(e) => setTyp(e.target.value as Typ)}>
							<option value="arithmetisch">arithmetisch</option>
							<option value="geometrisch">geometrisch</option>
						</select>
					</label>
					<label><Tex>{'a_0'}</Tex><input type="range" min={-10} max={20} step={1} value={a0} onChange={(e) => setA0(parseFloat(e.target.value))} /><span className="mono">{fmt(a0)}</span></label>
					{typ === 'arithmetisch' ? (
						<label><Tex>d</Tex><input type="range" min={-5} max={5} step={0.5} value={d} onChange={(e) => setD(parseFloat(e.target.value))} /><span className="mono">{fmt(d)}</span></label>
					) : (
						<label><Tex>q</Tex><input type="range" min={-1.5} max={1.5} step={0.05} value={q} onChange={(e) => setQ(parseFloat(e.target.value))} /><span className="mono">{fmt(q)}</span></label>
					)}
					<label><input type="checkbox" checked={zeigeReihe} onChange={(e) => setReihe(e.target.checked)} /> Reihe <Tex>{'s_n'}</Tex> zeigen</label>
				</div>
				<Tex block>{`${explizit} \\qquad ${reihe}`}</Tex>
				<div style={{ overflowX: 'auto' }}>
					<table style={{ fontSize: '0.85rem', margin: 0 }}>
						<tbody>
							<tr><th><Tex>k</Tex></th>{a.slice(0, 8).map((_, k) => <td key={k}>{k}</td>)}<td>…</td></tr>
							<tr><th style={{ color: '#f0a030' }}><Tex>{'a_k'}</Tex></th>{a.slice(0, 8).map((v, k) => <td key={k} className="mono">{anzeige(v)}</td>)}<td>…</td></tr>
							<tr><th style={{ color: '#4f7cff' }}><Tex>{'s_k'}</Tex></th>{s.slice(0, 8).map((v, k) => <td key={k} className="mono">{anzeige(v)}</td>)}<td>…</td></tr>
						</tbody>
					</table>
				</div>
				{typ === 'geometrisch' && (
					<span>
						{konvergent ? (
							<span className="feedback-ok">
								<Tex>{`|q| < 1`}</Tex>: Die Reihe konvergiert gegen <Tex>{`\\frac{a_0}{1-q} = \\frac{${fmt(a0)}}{1 - ${q < 0 ? `(${fmt(q)})` : fmt(q)}} = ${fmt(limes, 4)}`}</Tex> (gestrichelt).
							</span>
						) : (
							<span className="feedback-no"><Tex>{`|q| \\ge 1`}</Tex>: Die Reihe divergiert{a0 === 0 ? ' (ausser im trivialen Fall a₀ = 0)' : ''}.</span>
						)}
					</span>
				)}
				<p className="hint">
					<span style={{ color: '#f0a030' }}>Orange</span>: Folgenglieder <Tex>{'a_k'}</Tex>. <span style={{ color: '#4f7cff' }}>Blau</span>: Partialsummen <Tex>{'s_n = a_0 + \\dots + a_n'}</Tex>.
				</p>
			</div>
		</div>
	);
}
