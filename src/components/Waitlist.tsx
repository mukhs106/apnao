import { useEffect, useRef, useState, type FormEvent } from "react";
import { log, track } from "../lib/analytics";
import { illustration } from "../lib/paths";
import { cleanEmail, isEmail, joinWaitlist } from "../lib/waitlist";

const COOLDOWN_MS = 5000;
const DRAWINGS = ["tomato", "leaf", "onion"].map(illustration);
type Status = "idle" | "sending" | "invalid" | "failed" | "joined";

export function Waitlist() {
  const [status, setStatus] = useState<Status>("idle");
  const [coolingDown, setCoolingDown] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const disabled = status === "sending" || coolingDown;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        track("waitlist_form_viewed");
      },
      { threshold: 0.25 },
    );
    observer.observe(sectionRef.current!);
    return () => observer.disconnect();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;
    const data = new FormData(event.currentTarget);
    const email = cleanEmail(String(data.get("email") ?? ""));

    // Every attempt pauses the button for 5 seconds, whether or not it succeeds.
    setCoolingDown(true);
    timer.current = window.setTimeout(() => setCoolingDown(false), COOLDOWN_MS);

    if (!isEmail(email)) {
      setStatus("invalid");
      emailRef.current?.focus();
      return;
    }
    setStatus("sending");
    try {
      await joinWaitlist(email);
      setStatus("joined");
      track("waitlist_signup");
      log("info", "waitlist signup saved");
    } catch {
      setStatus("failed");
      log("error", "waitlist signup failed");
    }
  }

  return (
    <section className="waitlist" id="waitlist" aria-labelledby="waitlist-title" ref={sectionRef}>
      <div className="wrap waitlist__inner">
        <div className="waitlist__cuts" aria-hidden="true">
          {DRAWINGS.map((src) => <img key={src} src={src} alt="" width={480} height={480} loading="lazy" />)}
        </div>
        <div className="waitlist__text">
        <h2 id="waitlist-title">{status === "joined" ? "You're on the list" : "Be first to cook with Apnao"}</h2>
        {status !== "joined" && (
          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="form__row">
              <label className="visually-hidden" htmlFor="email">Email</label>
              <input
                ref={emailRef}
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Your email"
                required
                aria-invalid={status === "invalid"}
                aria-describedby={status === "invalid" ? "email-error email-note" : "email-note"}
              />
              <button className="button" type="submit" disabled={disabled}>Join the waitlist</button>
            </div>
            {status === "invalid" && <p className="error" id="email-error">Enter an email address, like name@example.com.</p>}
            <p className="note" id="email-note">We'll only email you when Apnao launches. We won't share your email.</p>
          </form>
        )}
        <div role="status">
          {status === "joined" && <p className="lead">We'll email you when Apnao is ready to cook with.</p>}
          {status === "failed" && <p className="error">Something went wrong. Please try again.</p>}
        </div>
        </div>
      </div>
    </section>
  );
}
