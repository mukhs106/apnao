import { useEffect, useRef, useState } from "react";
import { cut } from "../lib/paths";
import { RollingNumber } from "./RollingNumber";

// The demo's own estimates for chana masala, per serving, rice included. Swap ids: cm-tofu, cm-paneer.
const OPTIONS = [
  { id: "plain", label: "As it is", protein: 16, change: "Ready in 45 minutes.", drawing: "chickpeas" },
  { id: "tofu", label: "Tofu", protein: 23, change: "7 g more, 15 minutes longer. Adds soy.", drawing: "tofu" },
  { id: "paneer", label: "Paneer", protein: 25, change: "9 g more, 3 minutes longer. Adds dairy.", drawing: "paneer" },
] as const;
const PLAIN = OPTIONS[0];
const PANEER = OPTIONS[2];

export function Swap() {
  const [option, setOption] = useState<(typeof OPTIONS)[number]>(PLAIN);
  const [chosen, setChosen] = useState(false);
  const numberRef = useRef<HTMLParagraphElement>(null);

  // The first time the number is fully in view, it rolls to the paneer version to show what the buttons do.
  useEffect(() => {
    if (chosen) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setOption(PANEER);
      },
      { threshold: 1, rootMargin: "0px 0px -15% 0px" },
    );
    observer.observe(numberRef.current!);
    return () => observer.disconnect();
  }, [chosen]);

  return (
    <section className={`swap change${option === PLAIN ? "" : " is-changed"}`} aria-labelledby="swap-title">
      <div className="wrap swap__inner">
        <h2 id="swap-title">Your chana masala</h2>
        <fieldset className="choices">
          <legend className="visually-hidden">Choose a version</legend>
          {OPTIONS.map((o) => (
            <label className="choice" key={o.id}>
              <input
                className="visually-hidden"
                type="radio"
                name="swap"
                checked={o.id === option.id}
                onChange={() => {
                  setChosen(true);
                  setOption(o);
                }}
              />
              {o.label}
            </label>
          ))}
        </fieldset>
        {/* Announced only once the visitor picks something. */}
        <div aria-live={chosen ? "polite" : "off"} aria-atomic="true">
          <p className="swap__number" ref={numberRef}>
            <span className="visually-hidden">{option.protein} g</span>
            <RollingNumber value={option.protein} />
            <span aria-hidden="true">g</span>
          </p>
          <p className="lead">protein a serving. <span className="line">{option.change}</span></p>
        </div>
        <p className="note">Estimates, with rice.</p>
        {/* The key restarts the landing animation for each new ingredient. */}
        <div className="swap__cuts" key={option.id} aria-hidden="true">
          <img src={cut(option.drawing)} alt="" width={480} height={480} />
          <img src={cut(option.drawing)} alt="" width={480} height={480} />
        </div>
      </div>
    </section>
  );
}
