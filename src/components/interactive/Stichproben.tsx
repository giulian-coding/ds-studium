import { useEffect, useMemo, useState } from 'react';
import { mean, sd, rng, r } from './stats';

/**
 * Simulation: K Zufallsstichproben der Grösse n aus einer rechtsschiefen Population
 * (ähnlich wie die Velozählung aus Woche 14). Zeigt, wie die Stichprobenmittelwerte streuen.
 *
 * <Stichproben client:only="react" />
 */
const N_POP = 20000;
const POPULATION = (() => {
	const zufall = rng(2020);
	// rechtsschief, ganzzahlig: viele kleine Zählwerte, wenige grosse
	return Array.from({ length: N_POP }, () => Math.round(-12 * Math.log(1 - zufall()) * (zufall() < 0.15 ? 2.2 : 0.8)));
})();
const MU = mean(POPULATION);
const SIGMA = sd(POPULATION);
const GROESSEN = [5, 10, 15, 50, 100, 500, 1000];
const K = 1000;

function simuliere(n: number, seed: number) {
	const zufall = rng(seed);
	return Array.from({ length: K }, () => {
		let s = 0;
		for (let i = 0; i < n; i++) s += POPULATION[Math.floor(zufall() * N_POP)];
		return s / n;
	});
}

export default function Stichproben() {
	const [n, setN] = useState(15);
	const [seed, setSeed] = useState(1);
	const [tabelle, setTabelle] = useState<Record<number, { m: number; s: number }>>({});
	const mittelwerte = useMemo(() => simuliere(n, seed * 7919 + n), [n, seed]);
	const m = mean(mittelwerte);
	const s = sd(mittelwerte);
	useEffect(() => setTabelle((t) => ({ ...t, [n]: { m, s } })), [n, m, s]);

	// Histogramm der Mittelwerte auf fester Achse 0 … 40
	const lo = 0;
	const hi = 40;
	const bins = 40;
	const counts = new Array(bins).fill(0);
	mittelwerte.forEach((v) => {
		const i = Math.floor(((v - lo) / (hi - lo)) * bins);
		if (i >= 0 && i < bins) counts[i]++;
	});
	const cMax = Math.max(...counts, 1);
	const W = 600;
	const H = 140;
	const sx = (v: number) => 20 + ((v - lo) / (hi - lo)) * (W - 40);

	return (
		<div className="widget not-content">
			<div className="widget-body">
				<div className="widget-row">
					<label>
						Stichprobengrösse <code>n</code>
						<select value={n} onChange={(e) => setN(parseInt(e.target.value))}>
							{GROESSEN.map((g) => <option key={g} value={g}>{g}</option>)}
						</select>
					</label>
					<button onClick={() => setSeed((v) => v + 1)}>Neu simulieren</button>
					<span className="hint">Population: {N_POP} Werte, μ = {r(MU, 2)}, σ = {r(SIGMA, 2)} (rechtsschief)</span>
				</div>
				<svg viewBox={`0 0 ${W} ${H + 20}`} style={{ width: '100%', height: 'auto' }} role="img" aria-label="Histogramm der Stichprobenmittelwerte">
					{counts.map((c, i) => {
						const h = (c / cMax) * (H - 10);
						const a = lo + (i * (hi - lo)) / bins;
						return <rect key={i} x={sx(a)} y={H - h} width={(W - 40) / bins - 1} height={h} fill="color-mix(in srgb, var(--box-def) 45%, transparent)" stroke="var(--box-def)" />;
					})}
					<line x1={sx(MU)} x2={sx(MU)} y1={0} y2={H} stroke="var(--box-aufgabe)" strokeWidth={2} strokeDasharray="5 3" />
					{[0, 10, 20, 30, 40].map((g) => (
						<text key={g} x={sx(g)} y={H + 15} fontSize={11} textAnchor="middle" fill="var(--sl-color-gray-3)">{g}</text>
					))}
				</svg>
				<p className="hint">
					Histogramm von {K} Stichprobenmittelwerten <code>mean(sample(population, n))</code>. <span style={{ color: 'var(--box-aufgabe)' }}>Gestrichelt</span>: Populationsmittelwert μ.
				</p>
				<table style={{ fontSize: '0.88rem', margin: 0 }}>
					<thead><tr><th>n</th><th>Mittelwert der Mittelwerte</th><th>SD der Mittelwerte</th></tr></thead>
					<tbody>
						{GROESSEN.filter((g) => tabelle[g]).map((g) => (
							<tr key={g} style={g === n ? { fontWeight: 700 } : undefined}>
								<td>{g}</td><td className="mono">{r(tabelle[g].m, 2)}</td><td className="mono">{r(tabelle[g].s, 3)}</td>
							</tr>
						))}
					</tbody>
				</table>
				<p className="hint">Probiere mehrere n aus: Die Mittelwerte liegen immer um μ, aber ihre Streuung nimmt mit wachsendem n ab (etwa wie σ/√n).</p>
			</div>
		</div>
	);
}
