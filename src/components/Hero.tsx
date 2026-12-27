import { cut, photo } from "../lib/paths";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__text">
        <h1 id="hero-title">The food you grew up with, your way</h1>
        <p className="lead">See what changes when you swap an ingredient, before you cook it.</p>
        <a className="button" href="#waitlist">Join the waitlist</a>
      </div>
      <div className="hero__dish">
        <img
          className="hero__photo"
          src={photo("web/channa-masala-01-960.jpg")}
          alt="Chana masala with rice and coriander"
          width={960}
          height={720}
          fetchPriority="high"
        />
        <img className="hero__cut hero__cut--big" src={cut("paneer")} alt="" width={480} height={480} />
        <img className="hero__cut hero__cut--small" src={cut("paneer")} alt="" width={480} height={480} />
      </div>
    </section>
  );
}
