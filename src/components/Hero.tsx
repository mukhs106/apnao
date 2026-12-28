import { illustration, photo } from "../lib/paths";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__text">
        <h1 id="hero-title">The food you grew up with, your way</h1>
        <p className="lead">See what changes when you swap an ingredient, before you cook it.</p>
        <a className="button" href="#waitlist">Join the waitlist</a>
      </div>
      <img className="hero__thali" src={illustration("thali")} alt="" width={640} height={640} />
      <div className="hero__dish">
        <img
          className="hero__photo"
          src={photo("web/channa-masala-01-960.jpg")}
          alt="Chana masala with rice and coriander"
          width={960}
          height={720}
          fetchPriority="high"
        />
      </div>
    </section>
  );
}
