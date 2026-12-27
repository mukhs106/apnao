import { DEMO_URL, photo } from "../lib/paths";

export function Hero() {
  return (
    <section className="hero wrap" aria-labelledby="hero-title">
      <div className="hero__text">
        <h1 id="hero-title">Your favourite Indian dishes, your way</h1>
        <p className="lead">Hit your protein goals without giving up the food you grew up with.</p>
        <div className="actions">
          <a className="button" href="#waitlist">Join the waitlist</a>
          <a className="text-link" href={DEMO_URL}>Try the demo</a>
        </div>
      </div>
      <img
        className="hero__thali"
        src={photo("web/thali-no-bg-01-960.webp")}
        alt="A steel thali with curries, rice, onion, roti and papad"
        width={960}
        height={934}
        fetchPriority="high"
      />
    </section>
  );
}
