import { useState } from 'react';
import { Mafs, Coordinates, Vector, MovablePoint, Polygon, Line, Theme, type vec } from 'mafs';
import Tex, { fmt } from './Tex';

/**
 * Zwei Vektoren a, b in der Ebene: Summe, Skalarprodukt, Winkel, Projektion von b auf a,
 * Parallelogrammfläche = |det(a, b)| (z-Komponente des Vektorprodukts), lineare (Un)abhängigkeit.
 *
 * <Vektoren2D client:only="react" />
 */
export default function Vektoren2D() {
	const [a, setA] = useState<vec.Vector2>([3, 1]);
	const [b, setB] = useState<vec.Vector2>([1, 2]);
	const [zeige, setZeige] = useState<'summe' | 'projektion' | 'flaeche'>('projektion');

	const snap = (p: vec.Vector2): vec.Vector2 => [Math.round(p[0] * 2) / 2, Math.round(p[1] * 2) / 2];
	const dot = a[0] * b[0] + a[1] * b[1];
	const la = Math.hypot(...a);
	const lb = Math.hypot(...b);
	const cos = la && lb ? dot / (la * lb) : NaN;
	const winkel = (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
	const det = a[0] * b[1] - a[1] * b[0];
	const proj: vec.Vector2 = la ? [(dot / (la * la)) * a[0], (dot / (la * la)) * a[1]] : [0, 0];
	const s: vec.Vector2 = [a[0] + b[0], a[1] + b[1]];
	const vt = (v: vec.Vector2) => `\\begin{pmatrix} ${fmt(v[0])} \\\\ ${fmt(v[1])} \\end{pmatrix}`;

	return (
		<div className="widget not-content">
			<Mafs height={320} viewBox={{ x: [-4, 6], y: [-3, 5] }} zoom={false}>
				<Coordinates.Cartesian />
				{zeige === 'flaeche' && <Polygon points={[[0, 0], a, s, b]} color={Theme.green} fillOpacity={0.2} />}
				{zeige === 'summe' && (
					<>
						<Vector tail={a} tip={s} color={Theme.orange} opacity={0.4} style="dashed" />
						<Vector tail={b} tip={s} color={Theme.blue} opacity={0.4} style="dashed" />
						<Vector tip={s} color={Theme.green} weight={3} />
					</>
				)}
				{zeige === 'projektion' && (
					<>
						<Line.Segment point1={b} point2={proj} color={Theme.foreground} opacity={0.4} style="dashed" />
						<Vector tip={proj} color={Theme.green} weight={4} />
					</>
				)}
				<Vector tip={a} color={Theme.blue} weight={3} />
				<Vector tip={b} color={Theme.orange} weight={3} />
				<MovablePoint point={a} onMove={(p) => setA(snap(p))} color={Theme.blue} />
				<MovablePoint point={b} onMove={(p) => setB(snap(p))} color={Theme.orange} />
			</Mafs>
			<div className="widget-body">
				<div className="widget-row">
					<label>
						Zeige
						<select value={zeige} onChange={(e) => setZeige(e.target.value as typeof zeige)}>
							<option value="projektion">Projektion von b auf a</option>
							<option value="summe">Summe a + b</option>
							<option value="flaeche">Parallelogramm (Fläche)</option>
						</select>
					</label>
				</div>
				<Tex block>{`\\vec a = ${vt(a)},\\quad \\vec b = ${vt(b)},\\quad \\vec a\\cdot\\vec b = ${fmt(a[0])}\\cdot${fmt(b[0])} + ${fmt(a[1])}\\cdot${fmt(b[1])} = ${fmt(dot, 3)}`}</Tex>
				<div className="widget-row">
					<span><Tex>{`|\\vec a| = ${fmt(la, 3)},\\ |\\vec b| = ${fmt(lb, 3)}`}</Tex></span>
					<span><Tex>{`\\varphi = \\arccos\\frac{\\vec a\\cdot\\vec b}{|\\vec a||\\vec b|} = ${Number.isFinite(winkel) ? fmt(winkel, 1) : '–'}^\\circ`}</Tex></span>
				</div>
				{zeige === 'summe' && <Tex>{`\\vec a + \\vec b = ${vt(s)}`}</Tex>}
				{zeige === 'projektion' && <Tex>{`\\vec b_a = \\frac{\\vec a\\cdot\\vec b}{|\\vec a|^2}\\,\\vec a = \\frac{${fmt(dot, 3)}}{${fmt(la * la, 3)}}\\,\\vec a = ${vt([Math.round(proj[0] * 100) / 100, Math.round(proj[1] * 100) / 100])}`}</Tex>}
				{zeige === 'flaeche' && <Tex>{`A = |\\det(\\vec a, \\vec b)| = |${fmt(a[0])}\\cdot${fmt(b[1])} - ${fmt(a[1])}\\cdot${fmt(b[0])}| = ${fmt(Math.abs(det), 3)}`}</Tex>}
				<div className="widget-row">
					{dot === 0 && la > 0 && lb > 0 && <span className="feedback-ok">a · b = 0 ⇒ orthogonal (φ = 90°)</span>}
					{det === 0 ? <span className="feedback-no">det = 0 ⇒ kollinear, also linear abhängig</span> : <span className="hint">det ≠ 0 ⇒ linear unabhängig</span>}
				</div>
				<p className="hint">Ziehe die Pfeilspitzen (Raster 0.5). Skalarprodukt &gt; 0: spitzer Winkel, &lt; 0: stumpfer Winkel, = 0: rechter Winkel.</p>
			</div>
		</div>
	);
}
