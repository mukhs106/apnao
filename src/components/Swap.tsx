import { useState, type CSSProperties } from "react";
import { illustration } from "../lib/paths";

// The demo's own estimates for chana masala, per serving, rice included. Swap ids: cm-tofu, cm-paneer.
const AS_IT_IS = 16;
const MOST = 25;
const OPTIONS = [
  { drawing: "tomato", label: "As it is", protein: 16, delta: 0, tradeoff: "45 min", context: "Chana masala as it is gives you 16 g of protein a serving. It takes 45 minutes." },
  { drawing: "tofu", label: "Tofu", protein: 23, delta: 7, tradeoff: "15 min longer, adds soy", context: "Tofu in your chana masala gets you 7 g closer to your protein goal. It takes 15 minutes longer." },
  { drawing: "paneer", label: "Paneer", protein: 25, delta: 9, tradeoff: "3 min longer, adds dairy", context: "Paneer in your chana masala gets you 9 g closer to your protein goal. It takes 3 minutes longer." },
] as const;
const share = (grams: number) => `${(grams / MOST) * 100}%`;

export function Swap() {
  const [option, setOption] = useState<(typeof OPTIONS)[number]>(OPTIONS[2]);

  return (
    <section className="swap" aria-labelledby="swap-title">
      <div className="wrap">
        <h2 id="swap-title">Pick your version</h2>
        <p className="lead section__sub">See exactly what changes — protein, time, what it adds — before you decide.</p>
        <fieldset className="tiles">
          <legend className="visually-hidden">Chana masala: compare protein a serving</legend>
          {OPTIONS.map((o) => (
            <label className="tile" key={o.label}>
              <input className="visually-hidden" type="radio" name="swap" checked={o === option} onChange={() => setOption(o)} />
              <img className="tile__drawing" src={illustration(o.drawing)} alt="" width={480} height={480} />
              <span className="tile__name">{o.label}</span>
              <span className="tile__protein">{o.protein} g {o.delta > 0 && <span className="badge">+{o.delta} g</span>}</span>
              <span className="bar" aria-hidden="true" style={{ "--was": share(AS_IT_IS), "--more": share(o.delta) } as CSSProperties} />
              <span className="tile__tradeoff">{o.tradeoff}</span>
            </label>
          ))}
        </fieldset>
        <p className="swap__context" aria-live="polite">{option.context}</p>
        <p className="swap__note">Estimates, with rice.</p>
      </div>
    </section>
  );
}
