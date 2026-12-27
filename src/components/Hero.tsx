import { DEMO_URL, screenshot } from "../lib/paths";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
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
        <div className="phones">
          <img className="phone phone--back" src={screenshot("demo-recipe.webp")} alt="" width={780} height={1688} />
          <img
            className="phone phone--front"
            src={screenshot("demo-preview.webp")}
            alt="Apnao showing what adding 200 g of paneer does to chana palak: 9 g more protein per serving, 3 minutes longer, and adds dairy"
            width={780}
            height={1688}
            fetchPriority="high"
          />
        </div>
      </div>
    </section>
  );
}
