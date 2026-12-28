import { illustration } from "../lib/paths";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="wrap hero__inner">
        <div className="hero__text">
          <h1 id="hero-title">The food you grew up with, your way</h1>
          <p className="lead">See what changes when you swap an ingredient, before you cook it.</p>
          <a className="button" href="#waitlist">Join the waitlist</a>
        </div>
        <img
          className="hero__thali"
          src={illustration("thali")}
          alt="A steel thali with dal, sabzi, palak paneer, rice, a folded roti and salad"
          width={1200}
          height={1200}
          fetchPriority="high"
        />
      </div>
    </section>
  );
}
