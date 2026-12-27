import { useEffect, useRef, useState } from "react";
import { photo } from "../lib/paths";
import { RollingNumber } from "./RollingNumber";

// The demo's own estimates for chana masala, per serving, rice included. Swap ids: cm-tofu, cm-paneer.
const OPTIONS = [
  { id: "plain", label: "As it is", title: "as it is", protein: 16, change: "Ready in 45 minutes.", image: null },
  { id: "tofu", label: "Tofu", title: "with tofu", protein: 23, change: "7 g more. Takes 15 minutes longer.", image: "ingredients/tofu-160.jpg" },
  { id: "paneer", label: "Paneer", title: "with paneer", protein: 25, change: "9 g more. Takes 3 minutes longer.", image: "ingredients/paneer-80.jpg" },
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
    <section className="swap" aria-labelledby="swap-title">
      <div className="wrap swap__inner">
        <div>
          {/* Announced only once the visitor picks something. */}
          <div aria-live={chosen ? "polite" : "off"} aria-atomic="true">
            <h2 id="swap-title">Chana masala <span className="line">{option.title}</span></h2>
            <p className="swap__number" ref={numberRef}>
              <span className="visually-hidden">{option.protein} g</span>
              <RollingNumber value={option.protein} />
              <span aria-hidden="true">g</span>
            </p>
            <p className="lead">
              protein per serving. <span className="line">{option.change}</span>
            </p>
          </div>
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
                {o.image && <img src={photo(o.image)} alt="" width={36} height={36} />}
                {o.label}
              </label>
            ))}
          </fieldset>
          <p className="swap__note">Estimates, with rice. Tofu adds soy. Paneer adds dairy.</p>
        </div>
        <img
          className="swap__dish"
          src={photo("web/channa-masala-01-960.jpg")}
          alt="Chana masala in a bowl with rice"
          width={960}
          height={720}
          loading="lazy"
        />
      </div>
    </section>
  );
}
