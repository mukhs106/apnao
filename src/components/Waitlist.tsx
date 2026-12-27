import { useEffect, useRef, useState, type FormEvent } from "react";
import { cleanEmail, cleanNote, isEmail, joinWaitlist, NOTE_MAX } from "../lib/waitlist";

const COOLDOWN_MS = 5000;
type Status = "idle" | "sending" | "invalid" | "failed" | "joined";

export function Waitlist() {
  const [status, setStatus] = useState<Status>("idle");
  const [coolingDown, setCoolingDown] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const disabled = status === "sending" || coolingDown;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;
    const data = new FormData(event.currentTarget);
    const email = cleanEmail(String(data.get("email") ?? ""));
    const note = cleanNote(String(data.get("cooking_note") ?? ""));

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
      await joinWaitlist(email, note);
      setStatus("joined");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <section className="waitlist" id="waitlist" aria-labelledby="waitlist-title">
      <div className="wrap waitlist__inner">
        <h2 id="waitlist-title">Be first to cook with Apnao</h2>
        <div className="waitlist__card">
          {status !== "joined" && (
            <form className="form" onSubmit={handleSubmit} noValidate>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  ref={emailRef}
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  aria-invalid={status === "invalid"}
                  aria-describedby={status === "invalid" ? "email-error email-note" : "email-note"}
                />
                <p className="note" id="email-note">
                  Your email is only used to notify you when Apnao launches. We won't share it.
                </p>
                {status === "invalid" && <p className="error" id="email-error">Enter an email address, like name@example.com.</p>}
              </div>
              <div className="field">
                <label htmlFor="cooking-note">
                  How do you usually handle ingredient swaps when cooking? <span className="optional">(optional)</span>
                </label>
                <input id="cooking-note" name="cooking_note" type="text" maxLength={NOTE_MAX} />
              </div>
              <button className="button button--primary" type="submit" disabled={disabled}>Join the waitlist</button>
            </form>
          )}
          <div role="status">
            {status === "joined" && <p className="message">You're on the list. We'll be in touch.</p>}
            {status === "failed" && <p className="message">Something went wrong. Please try again.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
