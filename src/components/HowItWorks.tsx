import { useState, type ReactNode } from "react";
import { track } from "../lib/analytics";
import { DEMO_URL, screenshot } from "../lib/paths";

const icon = (paths: ReactNode) => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths}</svg>
);
// Each step shows its own screen of the demo. Retake them if the demo changes.
const STEPS = [
  {
    action: "Pick a dish", result: "Start with what you already cook.", image: "demo-pick.webp", alt: "The app's home screen, suggesting chana masala tonight",
    icon: icon(<><circle cx="8" cy="8" r="6.75" /><circle cx="8" cy="8" r="3.25" /></>),
  },
  {
    action: "Choose a swap", result: "You only see ones that work in that dish.", image: "demo-swap.webp", alt: "Chana masala in the app, compared as it is, with tofu and with paneer",
    icon: icon(<><path d="M2 5.5h11.5M10.5 2.5l3 3-3 3" /><path d="M14 10.5H2.5M5.5 7.5l-3 3 3 3" /></>),
  },
  {
    action: "Cook it", result: "The steps and times change to match.", image: "demo-cook.webp", alt: "A cooking step in the app: adding the paneer",
    icon: icon(<path d="M8 1.5c.4 2.6 4.25 4.1 4.25 8a4.25 4.25 0 0 1-8.5 0c0-1.7.9-2.7 1.75-3.6.3 1 .8 1.5 1.4 1.7C6.6 5.3 6.9 3.2 8 1.5Z" />),
  },
];

export function HowItWorks() {
  // Opens on the swap, the part only Apnao does.
  const [at, setAt] = useState(1);
  const step = STEPS[at]!;

  return (
    <section className="how" id="how-it-works" aria-labelledby="how-title">
      <div className="wrap how__inner">
        <div>
          <h2 id="how-title">Same dish, your version</h2>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.action} className={i < at ? "is-done" : i === at ? "is-on" : ""}>
                <button type="button" onClick={() => { setAt(i); track("how_it_works_step_selected", { step: s.action, position: i + 1 }); }} aria-current={i === at ? "step" : undefined}>
                  <span className="steps__icon">{s.icon}</span>
                  <span className="steps__text"><span className="steps__action">{s.action}</span><span>{s.result}</span></span>
                </button>
              </li>
            ))}
          </ol>
          <a className="button" href={DEMO_URL} onClick={() => track("demo_link_clicked", { location: "how_it_works" })}>Try the demo</a>
        </div>
        <div className="phone">
          <img key={step.image} src={screenshot(step.image)} alt={step.alt} width={784} height={1696} loading="lazy" />
        </div>
      </div>
    </section>
  );
}
