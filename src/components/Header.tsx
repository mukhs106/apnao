import { DEMO_URL } from "../lib/paths";

export function Header() {
  return (
    <header className="header-band">
      <div className="header wrap">
        <a className="wordmark" href={import.meta.env.BASE_URL}>Apnao</a>
        <nav aria-label="Main">
          <ul className="links">
            <li><a href="#how-it-works">How it works</a></li>
            <li><a href={DEMO_URL}>Demo</a></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
