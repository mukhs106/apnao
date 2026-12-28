import { useState, type CSSProperties } from "react";
import { illustration, screenshot } from "../lib/paths";

// The demo's own estimates for chana masala, per serving, rice included. Swap ids: cm-tofu, cm-paneer.
const AS_IT_IS = 16;
const MOST = 25;
const OPTIONS = [
  { drawing: "tomato", label: "As it is", protein: 16, delta: 0, tradeoff: "45 min", context: "As it is, a serving gives you 16 g of protein. It takes 45 minutes." },
  { drawing: "tofu", label: "Tofu", protein: 23, delta: 7, tradeoff: "15 min longer, adds soy", context: "Tofu gets you 7 g closer to your protein goal. It takes 15 minutes longer." },
  { drawing: "paneer", label: "Paneer", protein: 25, delta: 9, tradeoff: "3 min longer, adds dairy", context: "Paneer gets you 9 g closer to your protein goal. It takes 3 minutes longer." },
] as const;
const share = (grams: number) => `${(grams / MOST) * 100}%`;

export function Swap() {
  const [option, setOption] = useState<(typeof OPTIONS)[number]>(OPTIONS[2]);

  return (
    <section className="swap" aria-labelledby="swap-title">
      <h2 className="eyebrow wrap" id="swap-title">See what changes</h2>
      <div className="swap__dish">
        <img
          className="swap__photo"
          src={screenshot("chana-masala-wide-1200.jpg")}
          srcSet={`${screenshot("chana-masala-wide-1200.jpg")} 1200w, ${screenshot("chana-masala-wide-2400.jpg")} 2400w`}
          sizes="(max-width: 700px) 160vw, 100vw"
          alt="A bowl of chana masala with rice, cucumber and coriander"
          width={2400}
          height={1344}
          loading="lazy"
        />
        {/* The swap itself: what you pick lands on the dish. The key restarts the landing. */}
        {option.delta > 0 && (
          <div className="wrap swap__drop" key={option.label} aria-hidden="true">
            <img src={illustration(option.drawing)} alt="" width={480} height={480} />
            <img src={illustration(option.drawing)} alt="" width={480} height={480} />
          </div>
        )}
      </div>
      <div className="wrap">
        <fieldset className="tiles">
          <legend className="visually-hidden">Chana masala: compare protein a serving</legend>
          {OPTIONS.map((o) => (
            <label className="tile" key={o.label}>
              <input className="visually-hidden" type="radio" name="swap" checked={o === option} onChange={() => setOption(o)} />
              <img className="tile__drawing" src={illustration(o.drawing)} alt="" width={64} height={64} />
              <span className="tile__name">{o.label}</span>
              <span className="tile__protein">{o.protein} g {o.delta > 0 && <span className="badge">+{o.delta} g</span>}</span>
              <span className="bar" aria-hidden="true" style={{ "--was": share(AS_IT_IS), "--more": share(o.delta) } as CSSProperties} />
              <span className="tile__tradeoff">{o.tradeoff}</span>
            </label>
          ))}
        </fieldset>
        <p className="swap__context" aria-live="polite">{option.context}</p>
        <p className="swap__note">Protein a serving. Estimates, with rice.</p>
      </div>
    </section>
  );
}
