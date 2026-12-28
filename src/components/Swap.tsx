import { useState } from "react";

// The demo's own estimates for chana masala, per serving, rice included. Swap ids: cm-tofu, cm-paneer.
const OPTIONS = [
  { id: "plain", label: "As it is", protein: 16, delta: null, tradeoff: "45 min in all", context: "As it is, a serving gives you 16 g of protein. It takes 45 minutes." },
  { id: "tofu", label: "Tofu", protein: 23, delta: 7, tradeoff: "15 min longer, adds soy", context: "Tofu gets you 7 g closer to your protein goal. It takes 15 minutes longer." },
  { id: "paneer", label: "Paneer", protein: 25, delta: 9, tradeoff: "3 min longer, adds dairy", context: "Paneer gets you 9 g closer to your protein goal. It takes 3 minutes longer." },
] as const;

export function Swap() {
  const [option, setOption] = useState<(typeof OPTIONS)[number]>(OPTIONS[2]);

  return (
    <section className="swap" aria-labelledby="swap-title">
      <div className="wrap">
        <h2 id="swap-title">Your chana masala</h2>
        <fieldset className="tiles">
          <legend className="visually-hidden">Compare protein a serving</legend>
          {OPTIONS.map((o) => (
            <label className="tile" key={o.id}>
              <input className="visually-hidden" type="radio" name="swap" checked={o === option} onChange={() => setOption(o)} />
              <span className="tile__name">{o.label}</span>
              <span className="tile__protein">{o.protein} g<span className="visually-hidden"> protein</span></span>
              {o.delta ? <span className="badge">+{o.delta} g</span> : <span className="badge badge--none" aria-hidden="true">—</span>}
              <span className="tile__tradeoff">{o.tradeoff}</span>
            </label>
          ))}
        </fieldset>
        <p className="lead swap__context" aria-live="polite">{option.context}</p>
        <p className="note">Protein a serving. Estimates, with rice.</p>
      </div>
    </section>
  );
}
