import { Thali } from "./Thali";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="wrap hero__inner">
        <div className="hero__text">
          <h1 id="hero-title">The food you grew up with, your way</h1>
          <p className="lead">You want more protein, not different food. See what a swap changes before you cook it.</p>
          <a className="button" href="#waitlist">Join the waitlist</a>
        </div>
      </div>
      <Thali />
    </section>
  );
}
