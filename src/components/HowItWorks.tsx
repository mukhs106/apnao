// The same example as the hero, so the three steps tell one story.
const STEPS = [
  { action: "Pick a dish", result: "Chana palak, 40 min, serves 4." },
  { action: "Choose a swap", result: "Add 200 g paneer." },
  { action: "See what changes", result: "9 g more protein, 1 new step, 3 min longer." },
];

export function HowItWorks() {
  return (
    <section className="how" id="how-it-works" aria-labelledby="how-title">
      <div className="wrap">
        <h2 id="how-title">How it works</h2>
        <ol className="steps">
          {STEPS.map((step, i) => (
            <li className="step" key={step.action}>
              <span className="step__number" aria-hidden="true">{i + 1}</span>
              <h3>{step.action}</h3>
              <p>{step.result}</p>
            </li>
          ))}
        </ol>
        <p className="note how__note">Nutrition is an estimate per serving. Paneer adds dairy.</p>
      </div>
    </section>
  );
}
