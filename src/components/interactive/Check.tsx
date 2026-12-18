import { useState } from 'react';
import Tex from './Tex';

/**
 * Antwort-Check für Zahlen oder Zahlenmengen (Reihenfolge egal, doppelte Werte werden ignoriert).
 * <Check client:load frage="x_{1,2,3} =" loesung={[-1, -3, 2]} />
 * Akzeptiert Eingaben wie "2, -3, -1", "1/2" oder "0.5".
 */
const zahl = (t: string) => {
	if (t.includes('/')) {
		const [z, n] = t.split('/').map(Number);
		return z / n;
	}
	return Number(t);
};

export default function Check({ frage, loesung, toleranz = 1e-6 }: { frage?: string; loesung: number[]; toleranz?: number }) {
	const [eingabe, setEingabe] = useState('');
	const [status, setStatus] = useState<'offen' | 'richtig' | 'falsch' | 'teilweise'>('offen');

	const pruefen = () => {
		const werte = [...new Set(eingabe.split(/[;,\s]+/).filter(Boolean).map(zahl))];
		const soll = [...new Set(loesung)];
		if (werte.some((w) => !Number.isFinite(w))) return setStatus('falsch');
		const treffer = werte.filter((w) => soll.some((s) => Math.abs(s - w) < toleranz)).length;
		if (treffer === soll.length && werte.length === soll.length) setStatus('richtig');
		else if (treffer > 0 && treffer === werte.length) setStatus('teilweise');
		else setStatus('falsch');
	};

	return (
		<div className="widget not-content" style={{ background: 'transparent' }}>
			<div className="widget-body">
				<div className="widget-row">
					{frage && <Tex>{frage}</Tex>}
					<input
						type="text"
						value={eingabe}
						placeholder="z. B. 1, -2, 1/2"
						onChange={(e) => { setEingabe(e.target.value); setStatus('offen'); }}
						onKeyDown={(e) => e.key === 'Enter' && pruefen()}
					/>
					<button onClick={pruefen}>Prüfen</button>
					{status === 'richtig' && <span className="feedback-ok">✓ Richtig!</span>}
					{status === 'teilweise' && <span className="hint">Stimmt bisher, aber es fehlen noch Werte.</span>}
					{status === 'falsch' && <span className="feedback-no">✗ Noch nicht – versuch's nochmal.</span>}
				</div>
			</div>
		</div>
	);
}
