import { DEMO_URL, screenshot } from "../lib/paths";
import { Rings } from "./Rings";
import { RollingNumber } from "./RollingNumber";

// The demo's own estimates for swap "cp-paneer" on chana palak, 4 servings.
const PROTEIN = { before: 18, after: 27 };

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <Rings count={16} className="hero__rings" />
      <div className="wrap hero__inner">
        <div className="hero__text">
          <h1 id="hero-title">Your favourite Indian dishes, your way</h1>
          <p className="lead">
            Hit your protein goals without giving up the food you grew up with. Apnao shows you exactly what changes when
            you swap an ingredient.
          </p>
          <div className="actions">
            <a className="button button--primary" href="#waitlist">Join the waitlist</a>
            <a className="button button--secondary" href={DEMO_URL}>Try the demo</a>
          </div>
        </div>
        <div className="callout">
          <p className="visually-hidden">
            Protein per serving goes from {PROTEIN.before} to {PROTEIN.after} grams.
          </p>
          <p className="callout__before" aria-hidden="true">{PROTEIN.before} g →</p>
          <p className="callout__number" aria-hidden="true">
            <RollingNumber from={PROTEIN.before} to={PROTEIN.after} />
            <span className="callout__unit">g</span>
          </p>
          <p className="callout__label" aria-hidden="true">protein per serving</p>
          <p className="callout__story">Add 200 g paneer to chana palak and get there.</p>
          <p className="note">Estimate, rice included.</p>
        </div>
        <div className="phone">
          <img
            src={screenshot("demo-preview.webp")}
            alt="The Apnao demo comparing chana palak with and without paneer: ingredients, protein, fiber and time"
            width={780}
            height={1688}
            fetchPriority="high"
          />
        </div>
      </div>
    </section>
  );
}
