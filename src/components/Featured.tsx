import { screenshot } from "../lib/paths";

// The chana masala figures are the demo's. Roti: 40 g of flour each, a third of it besan (about 22 g of
// protein per 100 g, against 13 g in atta), is about 1.2 g more a roti, so it is stated for three.
const SWAPS = [
  { dish: "Roti", swap: "Swap ⅓ atta for besan", result: "+4 g", unit: "protein for 3 rotis", tradeoff: ["Same time", "Nuttier"], image: "swap-roti.jpg", alt: "A roti with charred spots on a steel plate" },
  { dish: "Chana masala", swap: "Add paneer", result: "+9 g", unit: "protein a serving", tradeoff: ["3 min longer", "Adds dairy"], image: "swap-chana-masala.jpg", alt: "Chana masala up close, with coriander" },
  // Placeholder photo: a creamy dal in a katori, until there is one of dal makhani.
  { dish: "Dal makhani", swap: "Swap cream for silken tofu", result: "Lighter", unit: "fewer calories", tradeoff: ["Same richness"], image: "swap-dal-makhani.jpg", alt: "A creamy dal in a steel katori" },
];

export function Featured() {
  return (
    <section className="featured" aria-labelledby="featured-title">
      <div className="wrap">
        <h2 id="featured-title">Swaps people are already making</h2>
        <ul className="cards">
          {SWAPS.map((s) => (
            <li className="card" key={s.dish}>
              <img src={screenshot(s.image)} alt={s.alt} width={1000} height={750} loading="lazy" />
              <div className="card__text">
                <h3>{s.dish}</h3>
                <p>{s.swap}</p>
                <p className="card__result"><strong>{s.result}</strong> {s.unit}</p>
                <p className="card__tradeoff">{s.tradeoff.join(" · ")}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
