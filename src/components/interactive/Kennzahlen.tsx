import { useState } from 'react';
import { mean, median, quantile, sd, variance, mad, iqr, modus, sortiert, r } from './stats';

/**
 * Kennzahlen, Boxplot, Stripchart und Histogramm für eigene Daten.
 * Rechnet wie R (var/sd mit n − 1, quantile Typ 7, mad mit 1.4826).
 *
 * <Kennzahlen client:only="react" daten="162 184 211 168" />
 */
const START = '162 184 211 168 173 189 186 164 175 182 178 176 170 179 175 190';

const parse = (s: string) =>
	s
		.split(/[\s,;]+/)
		.filter(Boolean)
		.map((t) => Number(t.replace(',', '.')))
		.filter(Number.isFinite);

export default function Kennzahlen({ daten = START, einheit = 'cm' }) {
	const [text, setText] = useState(daten);
	const [breite, setBreite] = useState(0);
	const x = parse(text);
	const n = x.length;

	if (n < 2) {
		return (
			<div className="widget not-content">
				<div className="widget-body">
					<textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} style={{ width: '100%' }} />
					<span className="feedback-no">Mindestens 2 Zahlen eingeben.</span>
				</div>
			</div>
		);
	}

	const s = sortiert(x);
	const q1 = quantile(x, 0.25);
	const q3 = quantile(x, 0.75);
	const med = median(x);
	const IQR = iqr(x);
	const lo = Math.min(...s.filter((v) => v >= q1 - 1.5 * IQR));
	const hi = Math.max(...s.filter((v) => v <= q3 + 1.5 * IQR));
	const ausreisser = s.filter((v) => v < lo || v > hi);
	const mo = modus(x);

	// Skala
	const min = s[0];
	const max = s[n - 1];
	const pad = (max - min) * 0.05 || 1;
	const W = 640;
	const sx = (v: number) => 20 + ((v - (min - pad)) / (max - min + 2 * pad)) * (W - 40);

	// Histogramm (Default: Sturges-Regel k ≈ 1 + log2(n) wie in R)
	const kDefault = Math.ceil(1 + Math.log2(n));
	const bw = breite > 0 ? breite : (max - min) / kDefault || 1;
	const start = Math.floor(min / bw) * bw;
	const klassen: { a: number; b: number; c: number }[] = [];
	for (let a = start; a < max || klassen.length === 0; a += bw) klassen.push({ a, b: a + bw, c: 0 });
	// Klassen "(a, b]" wie hist() in R, erste Klasse inkl. linkem Rand
	s.forEach((v) => {
		const i = Math.max(0, Math.min(klassen.length - 1, Math.ceil((v - start) / bw) - 1));
		klassen[i].c++;
	});
	const cMax = Math.max(...klassen.map((k) => k.c));
	const sxH = (v: number) => 20 + ((v - klassen[0].a) / (klassen.at(-1)!.b - klassen[0].a)) * (W - 40);

	const zeile = (label: string, wert: string, art: string) => (
		<tr key={label}>
			<td>{label}</td>
			<td className="mono">{wert}</td>
			<td className="hint">{art}</td>
		</tr>
	);

	return (
		<div className="widget not-content">
			<div className="widget-body">
				<label style={{ display: 'grid', gap: '0.3rem' }}>
					Daten (durch Leerzeichen oder Komma getrennt)
					<textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} style={{ width: '100%', fontFamily: 'var(--sl-font-mono)' }} />
				</label>
				<div className="widget-row">
					<button className="ghost" onClick={() => setText(text + ' 1000')}>Ausreisser 1000 hinzufügen</button>
					<button className="ghost" onClick={() => setText(daten)}>Zurücksetzen</button>
				</div>

				<svg viewBox={`0 0 ${W} 120`} style={{ width: '100%', height: 'auto' }} role="img" aria-label="Boxplot und Stripchart">
					{/* Stripchart (gestapelt) */}
					{(() => {
						const gezaehlt = new Map<number, number>();
						return s.map((v, i) => {
							const k = gezaehlt.get(v) ?? 0;
							gezaehlt.set(v, k + 1);
							return <circle key={i} cx={sx(v)} cy={100 - k * 7} r={3} fill="var(--sl-color-gray-3)" />;
						});
					})()}
					{/* Boxplot */}
					<line x1={sx(lo)} x2={sx(q1)} y1={40} y2={40} stroke="var(--sl-color-white)" />
					<line x1={sx(q3)} x2={sx(hi)} y1={40} y2={40} stroke="var(--sl-color-white)" />
					<line x1={sx(lo)} x2={sx(lo)} y1={30} y2={50} stroke="var(--sl-color-white)" />
					<line x1={sx(hi)} x2={sx(hi)} y1={30} y2={50} stroke="var(--sl-color-white)" />
					<rect x={sx(q1)} y={22} width={Math.max(1, sx(q3) - sx(q1))} height={36} fill="color-mix(in srgb, var(--box-def) 25%, transparent)" stroke="var(--box-def)" strokeWidth={2} />
					<line x1={sx(med)} x2={sx(med)} y1={22} y2={58} stroke="var(--box-aufgabe)" strokeWidth={3} />
					<line x1={sx(mean(x))} x2={sx(mean(x))} y1={14} y2={66} stroke="var(--box-bsp)" strokeDasharray="4 3" strokeWidth={2} />
					{ausreisser.map((v, i) => (
						<circle key={i} cx={sx(v)} cy={40} r={4} fill="none" stroke="#e5534b" strokeWidth={2} />
					))}
					<text x={sx(min)} y={118} fontSize={11} fill="var(--sl-color-gray-3)" textAnchor="middle">{r(min, 2)}</text>
					<text x={sx(max)} y={118} fontSize={11} fill="var(--sl-color-gray-3)" textAnchor="middle">{r(max, 2)}</text>
				</svg>
				<p className="hint">
					Box = <span style={{ color: 'var(--box-def)' }}>Q1 bis Q3</span>, <span style={{ color: 'var(--box-aufgabe)' }}>Strich = Median</span>,{' '}
					<span style={{ color: 'var(--box-bsp)' }}>gestrichelt = Mittelwert</span>. Whisker bis zur extremsten Beobachtung innerhalb von 1.5·IQR, <span style={{ color: '#e5534b' }}>Kreise = Ausreisser</span>. Graue Punkte: gestapelter Stripchart.
				</p>

				<svg viewBox={`0 0 ${W} 150`} style={{ width: '100%', height: 'auto' }} role="img" aria-label="Histogramm">
					{klassen.map((k, i) => {
						const h = (k.c / cMax) * 110;
						return (
							<g key={i}>
								<rect x={sxH(k.a)} y={125 - h} width={sxH(k.b) - sxH(k.a)} height={h} fill="color-mix(in srgb, var(--box-def) 35%, transparent)" stroke="var(--box-def)" />
								{k.c > 0 && <text x={(sxH(k.a) + sxH(k.b)) / 2} y={120 - h} fontSize={11} textAnchor="middle" fill="var(--sl-color-white)">{k.c}</text>}
								<text x={sxH(k.a)} y={142} fontSize={10} textAnchor="middle" fill="var(--sl-color-gray-3)">{r(k.a, 1)}</text>
							</g>
						);
					})}
					<text x={sxH(klassen.at(-1)!.b)} y={142} fontSize={10} textAnchor="middle" fill="var(--sl-color-gray-3)">{r(klassen.at(-1)!.b, 1)}</text>
				</svg>
				<div className="widget-row">
					<label>
						Klassenbreite
						<input type="range" min={0} max={Math.max(1, Math.ceil((max - min) / 2))} step={Math.max(0.1, Math.round((max - min) / 100) || 0.1)} value={breite} onChange={(e) => setBreite(parseFloat(e.target.value))} />
						<span className="mono">{breite > 0 ? r(breite, 2) : `auto (k = ${kDefault})`}</span>
					</label>
					<span className="hint">Ganz links = Sturges-Regel <code>k ≈ 1 + log2(n)</code> wie <code>hist()</code> in R.</span>
				</div>

				<table style={{ fontSize: '0.88rem', margin: 0 }}>
					<thead>
						<tr><th>Kennzahl</th><th>Wert [{einheit}]</th><th>Art / R-Befehl</th></tr>
					</thead>
					<tbody>
						{zeile('n', String(n), 'length(x)')}
						{zeile('Mittelwert', r(mean(x)), 'Lage, nicht robust · mean(x)')}
						{zeile('Median', r(med), 'Lage, robust · median(x)')}
						{zeile('Modus', mo.length ? mo.map((v) => r(v)).join(', ') : '–', 'Lage, nur diskret sinnvoll')}
						{zeile('Q1 / Q3', `${r(q1)} / ${r(q3)}`, 'Lage · quantile(x, c(0.25, 0.75))')}
						{zeile('Varianz', r(variance(x)), 'Streuung, nicht robust · var(x)')}
						{zeile('Standardabweichung', r(sd(x)), 'Streuung, nicht robust · sd(x)')}
						{zeile('IQR', r(IQR), 'Streuung, robust · IQR(x)')}
						{zeile('MAD', r(mad(x)), 'Streuung, robust · mad(x)')}
						{zeile('Spannweite', r(max - min), 'Streuung, ungeeignet · diff(range(x))')}
					</tbody>
				</table>
				<p className="hint">
					Füge den Ausreisser hinzu: Mittelwert, sd und Spannweite springen, Median, IQR und MAD bleiben fast gleich. Das meint „robust“.
				</p>
			</div>
		</div>
	);
}
