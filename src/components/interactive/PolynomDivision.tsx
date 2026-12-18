import { useMemo, useState } from 'react';
import Tex, { polyTex } from './Tex';

/**
 * Polynomdivision Schritt für Schritt.
 * Koeffizienten werden vom höchsten Grad abwärts eingegeben, z. B. "1, 2, -5, -6" = x³ + 2x² − 5x − 6.
 */
type Schritt = { term: number[]; produkt: number[]; rest: number[] };

/** highest-first → lowest-first für polyTex */
const tex = (hf: number[]) => polyTex([...hf].reverse());
const trim = (hf: number[]) => {
	const i = hf.findIndex((c) => Math.abs(c) > 1e-9);
	return i === -1 ? [0] : hf.slice(i);
};
const parse = (s: string) =>
	trim(
		s.split(/[,;\s]+/).filter(Boolean).map((t) => {
			if (t.includes('/')) { const [z, n] = t.split('/').map(Number); return z / n; }
			return Number(t);
		}),
	);

function dividiere(p: number[], q: number[]) {
	const schritte: Schritt[] = [];
	let rest = [...p];
	const quotient: number[] = new Array(Math.max(p.length - q.length + 1, 1)).fill(0);
	while (rest.length >= q.length && !(rest.length === 1 && rest[0] === 0)) {
		const faktor = rest[0] / q[0];
		const exp = rest.length - q.length;
		quotient[quotient.length - 1 - exp] = faktor;
		const term = [faktor, ...new Array(exp).fill(0)];
		const produkt = [...q.map((c) => c * faktor), ...new Array(exp).fill(0)];
		const neu = rest.map((c, i) => c - produkt[i]);
		rest = neu.length > 1 ? trim(neu.slice(1)) : [0];
		schritte.push({ term, produkt, rest });
		if (schritte.length > 12) break;
	}
	return { schritte, quotient: trim(quotient), rest };
}

export default function PolynomDivision({ p: pStart = '1, 2, -5, -6', q: qStart = '1, 1' }) {
	const [pIn, setPIn] = useState(pStart);
	const [qIn, setQIn] = useState(qStart);
	const [sichtbar, setSichtbar] = useState(0);

	const p = parse(pIn);
	const q = parse(qIn);
	const gueltig = p.every(Number.isFinite) && q.every(Number.isFinite) && !(q.length === 1 && q[0] === 0);
	const { schritte, quotient, rest } = useMemo(() => (gueltig ? dividiere(p, q) : { schritte: [], quotient: [0], rest: [0] }), [pIn, qIn]);
	const fertig = sichtbar >= schritte.length;
	const restNull = rest.length === 1 && Math.abs(rest[0]) < 1e-9;

	const update = (set: (s: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => { set(e.target.value); setSichtbar(0); };

	return (
		<div className="widget not-content">
			<div className="widget-body">
				<div className="widget-row">
					<label>p(x): <input type="text" value={pIn} onChange={update(setPIn)} size={16} /></label>
					<label>q(x): <input type="text" value={qIn} onChange={update(setQIn)} size={10} /></label>
				</div>
				<p className="hint">Koeffizienten vom höchsten Grad abwärts, Lücken mit 0 füllen. Brüche wie 1/2 gehen auch.</p>
				{gueltig ? (
					<>
						<Tex block>{`(${tex(p)}) : (${tex(q)})`}</Tex>
						{schritte.slice(0, sichtbar).map((s, i) => (
							<div key={i} style={{ borderLeft: '3px solid var(--sl-color-accent)', paddingLeft: '0.8rem' }}>
								<strong>Schritt {i + 1}</strong>
								<Tex block>{`\\text{Teile führende Terme: } \\to ${tex(s.term)}`}</Tex>
								<Tex block>{`${s.term[0] < 0 ? `(${tex(s.term)})` : tex(s.term)} \\cdot (${tex(q)}) = ${tex(s.produkt)}`}</Tex>
								<Tex block>{`\\text{Subtrahieren} \\Rightarrow \\text{Rest: } ${tex(s.rest)}`}</Tex>
							</div>
						))}
						{fertig && schritte.length > 0 && (
							<div className="box" style={{ ['--box-color' as string]: 'var(--box-bsp)' }}>
								<Tex block>{`(${tex(p)}) : (${tex(q)}) = ${tex(quotient)}${restNull ? '' : ` + \\frac{${tex(rest)}}{${tex(q)}}`}`}</Tex>
								{restNull ? (
									<span className="feedback-ok">✓ Division geht auf (Rest 0)</span>
								) : (
									<span>Quotient <Tex>{tex(quotient)}</Tex>, Rest <Tex>{tex(rest)}</Tex></span>
								)}
							</div>
						)}
						<div className="widget-row">
							<button onClick={() => setSichtbar((s) => s + 1)} disabled={fertig}>Nächster Schritt</button>
							<button className="ghost" onClick={() => setSichtbar(schritte.length)} disabled={fertig}>Alles zeigen</button>
							<button className="ghost" onClick={() => setSichtbar(0)} disabled={sichtbar === 0}>Neu starten</button>
							<span className="hint">{sichtbar}/{schritte.length} Schritte</span>
						</div>
					</>
				) : (
					<span className="feedback-no">Ungültige Eingabe</span>
				)}
			</div>
		</div>
	);
}

