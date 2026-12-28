import { track } from "../lib/analytics";
import { DEMO_URL } from "../lib/paths";

// Placeholders: replace both before launch.
const INSTAGRAM_URL = "https://instagram.com/apnao";
const CONTACT_EMAIL = "hello@apnao.app";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__inner">
        <p className="wordmark">Apnao</p>
        <nav aria-label="Footer">
          <ul className="links">
            <li><a href={DEMO_URL} onClick={() => track("demo_link_clicked", { location: "footer" })}>Demo</a></li>
            <li><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
          </ul>
        </nav>
        <p className="footer__legal">© 2027 Apnao</p>
      </div>
    </footer>
  );
}
