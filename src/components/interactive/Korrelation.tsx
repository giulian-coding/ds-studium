import { useState } from 'react';
import { Mafs, Coordinates, MovablePoint, Point, Theme, type vec } from 'mafs';
import { pearson, spearman, mean, r } from './stats';

/**
 * Streudiagramm mit verschiebbaren Punkten: Pearson- vs. Spearman-Korrelation.
 *
 * <Korrelation client:only="react" />
 */
const xs = [-4, -3.2, -2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4, 3.2, 4];
const PRESETS: Record<string, { label: string; pts: vec.Vector2[] }> = {
	linear: { label: 'linear', pts: xs.map((x, i) => [x, 0.7 * x + [0.6, -0.5, 0.4, -0.8, 0.2, 0.5, -0.4, 0.7, -0.3, 0.1, -0.6][i]]) },
	monoton: { label: 'monoton, nicht linear', pts: xs.map((x) => [x, Math.exp(x / 1.6) - 2.5]) },
	ausreisser: { label: 'linear + Ausreisser', pts: xs.map((x, i) => (i === 10 ? [4, -4] : [x, 0.7 * x + [0.3, -0.2, 0.2, -0.3, 0.1, 0.2, -0.2, 0.3, -0.1, 0.1, 0][i]])) },
	u: { label: 'U-Form', pts: xs.map((x) => [x, 0.35 * x * x - 2.5]) },
	keiner: { label: 'kein Zusammenhang', pts: xs.map((x, i) => [x, [1.5, -2, 0.5, 2.5, -1, -2.5, 2, -0.5, 1, -1.5, 0.3][i]]) },
};

export default function Korrelation({ start = 'linear' }) {
	const [pts, setPts] = useState<vec.Vector2[]>(PRESETS[start].pts);
	const x = pts.map((p) => p[0]);
	const y = pts.map((p) => p[1]);
	const rp = pearson(x, y);
	const rs = spearman(x, y);
	const mx = mean(x);
	const my = mean(y);

	return (
		<div className="widget not-content">
			<Mafs height={320} viewBox={{ x: [-5, 5], y: [-5, 5] }} preserveAspectRatio={false} zoom={false}>
				<Coordinates.Cartesian subdivisions={false} />
				{/* Schwerpunkt und Quadranten wie in der Kovarianz-Herleitung */}
				<Point x={mx} y={my} color={Theme.green} />
				{pts.map((p, i) => (
					<MovablePoint
						key={i}
						point={p}
						color={(p[0] - mx) * (p[1] - my) >= 0 ? Theme.blue : Theme.orange}
						constrain={([a, b]) => [Math.max(-4.9, Math.min(4.9, a)), Math.max(-4.9, Math.min(4.9, b))]}
						onMove={(np) => setPts((old) => old.map((q, j) => (j === i ? np : q)))}
					/>
				))}
			</Mafs>
			<div className="widget-body">
				<div className="widget-row">
					{Object.entries(PRESETS).map(([k, v]) => (
						<button key={k} className="ghost" onClick={() => setPts(v.pts)}>{v.label}</button>
					))}
				</div>
				<div className="widget-row" style={{ fontSize: '1.05rem' }}>
					<span>Pearson <code>cor(x, y)</code> = <strong className="mono">{r(rp)}</strong></span>
					<span>Spearman <code>cor(x, y, method = "spearman")</code> = <strong className="mono">{r(rs)}</strong></span>
				</div>
				<p className="hint">
					Ziehe die Punkte. <span style={{ color: '#4f7cff' }}>Blau</span>: Quadrant I oder III bezüglich des grünen Schwerpunkts <code>(x̄, ȳ)</code>, Produkt <code>(xᵢ − x̄)(yᵢ − ȳ) &gt; 0</code>. <span style={{ color: '#f0a030' }}>Orange</span>: Quadrant II oder IV, Produkt &lt; 0. Vergleiche „monoton“ (Spearman = 1, Pearson &lt; 1) und „U-Form“ (beide ≈ 0, obwohl ein klarer Zusammenhang besteht).
				</p>
			</div>
		</div>
	);
}
