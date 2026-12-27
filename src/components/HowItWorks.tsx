import { DEMO_URL, screenshot } from "../lib/paths";

const STEPS = [
  { action: "Pick a dish", result: "Start with what you already cook." },
  { action: "Choose a swap", result: "You only see ones that work in that dish." },
  { action: "Cook it", result: "The steps and times change to match." },
];

export function HowItWorks() {
  return (
    <section className="how" id="how-it-works" aria-labelledby="how-title">
      <div className="how__text">
        <h2 className="visually-hidden" id="how-title">How it works</h2>
        <ol className="steps">
          {STEPS.map((step) => (
            <li key={step.action}>
              <h3>{step.action}</h3>
              <p>{step.result}</p>
            </li>
          ))}
        </ol>
        <a className="text-link" href={DEMO_URL}>Try the demo</a>
      </div>
      <div className="how__phone">
        <div className="phone">
        <img
          src={screenshot("demo-preview.webp")}
          alt="The Apnao demo showing what changes when you add paneer to chana masala"
          width={784}
          height={1696}
          loading="lazy"
        />
        </div>
      </div>
    </section>
  );
}
