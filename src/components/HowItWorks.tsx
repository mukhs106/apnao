import { image } from "../lib/paths";

const DISHES = [
  { name: "Chana palak", photo: "web/chana-palak-02-480.jpg" },
  { name: "Aloo paratha", photo: "web/aloo-paratha-02-480.jpg" },
  { name: "Punjabi kadhi", photo: "web/punjabi-kadhi-02-480.jpg" },
];

const SWAPS = [
  { name: "Add 200 g paneer", photo: "ingredients/paneer-80.jpg" },
  { name: "Add frozen peas", photo: "ingredients/frozen-peas-160.jpg" },
  { name: "Use kale instead of spinach", photo: "ingredients/kale-160.jpg" },
];

// The demo's own estimates for swap "cp-paneer" on chana palak, 4 servings.
const CHANGES = [
  { label: "Protein", value: "18 to 27 g", gain: true },
  { label: "Energy", value: "560 to 720 kcal" },
  { label: "Quantities", value: "200 g paneer added" },
  { label: "Cooking steps", value: "1 new, 3 min longer" },
];

function PhotoList({ items }: { items: { name: string; photo: string }[] }) {
  return (
    <ul className="rows">
      {items.map((item) => (
        <li key={item.name}>
          <img src={image(item.photo)} alt="" width={44} height={44} loading="lazy" />
          {item.name}
        </li>
      ))}
    </ul>
  );
}

export function HowItWorks() {
  return (
    <section className="how" id="how-it-works" aria-labelledby="how-title">
      <div className="wrap">
        <h2 id="how-title">How it works</h2>
        <ol className="steps">
          <li className="step">
            <span className="step__number" aria-hidden="true">1</span>
            <h3>Pick a dish</h3>
            <p>Start with a recipe you already love.</p>
            <PhotoList items={DISHES} />
          </li>
          <li className="step">
            <span className="step__number" aria-hidden="true">2</span>
            <h3>Choose a swap</h3>
            <p>Each one is written for that dish.</p>
            <PhotoList items={SWAPS} />
          </li>
          <li className="step">
            <span className="step__number" aria-hidden="true">3</span>
            <h3>See what changes</h3>
            <p>Nutrition, quantities and cooking steps.</p>
            <dl className="changes">
              {CHANGES.map((change) => (
                <div key={change.label}>
                  <dt>{change.label}</dt>
                  <dd className={change.gain ? "gain" : undefined}>{change.value}</dd>
                </div>
              ))}
            </dl>
          </li>
        </ol>
        <p className="how__example note">Example: chana palak with paneer. Nutrition is estimated per serving, rice included. Paneer adds dairy.</p>
      </div>
    </section>
  );
}
