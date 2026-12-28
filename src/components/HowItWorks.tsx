import { DEMO_URL, screenshot } from "../lib/paths";

// Three screens of the demo, one for each step. Retake them if the demo changes.
const STEPS = [
  { action: "Pick a dish", result: "Start with what you already cook.", image: "demo-pick.webp", alt: "The demo's search screen, asking what you have" },
  { action: "Choose a swap", result: "You only see ones that work in that dish.", image: "demo-swap.webp", alt: "Chana masala in the demo, comparing it as it is, with tofu and with paneer" },
  { action: "Cook it", result: "The steps and times change to match.", image: "demo-cook.webp", alt: "A cooking step in the demo: adding the paneer" },
];

export function HowItWorks() {
  return (
    <section className="how" id="how-it-works" aria-labelledby="how-title">
      <div className="wrap how__head">
        <h2 id="how-title">Same dish, your version</h2>
        <a className="button button--ink" href={DEMO_URL}>Try the demo</a>
      </div>
      {/* On phones the row scrolls sideways, so it can take keyboard focus */}
      <ol className="steps" tabIndex={0} aria-label="How it works">
        {STEPS.map((step) => (
          <li key={step.action}>
            <div className="phone">
              <img src={screenshot(step.image)} alt={step.alt} width={784} height={1696} loading="lazy" />
            </div>
            <h3>{step.action}</h3>
            <p>{step.result}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
