import { useState } from 'react';
import { Mafs, Coordinates, Plot, MovablePoint, Theme, type vec } from 'mafs';
import Tex, { fmt, polyTex } from './Tex';

/**
 * Polynom über seine Nullstellen bauen: p(x) = a·(x − x1)(x − x2)…
 * Nullstellen auf der x-Achse ziehen (rastet auf 0.5 ein).
 * Zeigt Linearfaktor-Form, ausmultiplizierte Form, Vielfachheiten und Verhalten für x → ±∞.
 */
const START = [-1, -1, 2, 3];

function ausmultiplizieren(a: number, roots: number[]): number[] {
	// Koeffizienten [a0, a1, …, an]
	let coeffs = [a];
	for (const r of roots) {
		const next = new Array(coeffs.length + 1).fill(0);
		coeffs.forEach((c, k) => {
			next[k + 1] += c; //   c·x^k · x
			next[k] -= c * r; //   c·x^k · (−r)
		});
		coeffs = next;
	}
	return coeffs;
}

const snap = ([x]: vec.Vector2): vec.Vector2 => [Math.max(-5, Math.min(5, Math.round(x * 2) / 2)), 0];

export default function PolynomExplorer({ grad: startGrad = 3, a: startA = 2 }) {
	const [grad, setGrad] = useState(startGrad);
	const [a, setA] = useState(startA);
	const [roots, setRoots] = useState(START);
	const aktiv = roots.slice(0, grad);
	const p = (x: number) => aktiv.reduce((acc, r) => acc * (x - r), a);

	// Vielfachheiten
	const vielfach = new Map<number, number>();
	aktiv.forEach((r) => vielfach.set(r, (vielfach.get(r) ?? 0) + 1));
	const sortiert = [...vielfach.entries()].sort((u, v) => u[0] - v[0]);

	const faktoren = sortiert
		.map(([r, m]) => {
			const lin = r === 0 ? 'x' : `(x ${r > 0 ? '-' : '+'} ${fmt(Math.abs(r))})`;
			return m > 1 ? `${lin}^{${m}}` : lin;
		})
		.join('');
	const aTex = a === 1 ? '' : a === -1 ? '-' : fmt(a);

	const rechts = a > 0 ? '+\\infty' : '-\\infty';
	const links = (grad % 2 === 0) === a > 0 ? '+\\infty' : '-\\infty';

	return (
		<div className="widget not-content">
			<Mafs height={340} viewBox={{ x: [-5, 5], y: [-8, 8] }} preserveAspectRatio={false} zoom={false}>
				<Coordinates.Cartesian xAxis={{ lines: 1 }} yAxis={{ lines: 2 }} />
				<Plot.OfX y={p} color={Theme.blue} weight={3} />
				{aktiv.map((r, i) => (
					<MovablePoint
						key={i}
						point={[r, 0]}
						constrain={snap}
						color={Theme.orange}
						onMove={([x]) => setRoots((old) => old.map((v, j) => (j === i ? x : v)))}
					/>
				))}
			</Mafs>
			<div className="widget-body">
				<div className="widget-row">
					<label>
						Grad
						<select value={grad} onChange={(e) => setGrad(parseInt(e.target.value))}>
							{[1, 2, 3, 4].map((g) => <option key={g} value={g}>{g}</option>)}
						</select>
					</label>
					<label>
						Leitkoeffizient <Tex>a</Tex>
						<input type="range" min={-3} max={3} step={0.25} value={a} onChange={(e) => setA(parseFloat(e.target.value) || 0.25)} />
						<span className="mono">{fmt(a)}</span>
					</label>
				</div>
				<Tex block>{`p(x) = ${aTex}${faktoren} = ${polyTex(ausmultiplizieren(a, aktiv))}`}</Tex>
				<div className="widget-row">
					<span>
						Nullstellen:{' '}
						{sortiert.map(([r, m]) => (
							<span key={r} style={{ marginRight: '0.8rem' }}>
								<Tex>{`x=${fmt(r)}`}</Tex> {m === 1 ? '(einfach → schneidet)' : m === 2 ? '(doppelt → berührt)' : `(${m}-fach → Sattel)`}
							</span>
						))}
					</span>
				</div>
				<span>
					Verhalten: <Tex>{`x\\to-\\infty:\\; p(x)\\to ${links}`}</Tex>, <Tex>{`\\quad x\\to+\\infty:\\; p(x)\\to ${rechts}`}</Tex>
				</span>
				<p className="hint">Ziehe die orangen Punkte. Lege zwei Punkte aufeinander, um eine doppelte Nullstelle zu erzeugen.</p>
			</div>
		</div>
	);
}
