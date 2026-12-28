import { useEffect, useRef, useState, type CSSProperties } from "react";
import { illustration } from "../lib/paths";

// Where each katori sits in thali.webp, on its 400 by 400 grid (see scripts/make-illustrations.mjs).
// Protein is per serving. Tofu, palak and rice follow the demo's ingredient data: 50 g of tofu,
// tofu in place of the paneer, and 25 g of the 75 g of rice cooked as moong dal. The dal is 60 g of Greek yogurt.
const KATORIS = [
  { dish: "Dal", swap: "add Greek yogurt", protein: 6, x: 147, y: 103 },
  { dish: "Palak paneer", swap: "use tofu for the paneer", protein: 3, x: 253, y: 103 },
  { dish: "Rice", swap: "cook ⅓ of it as moong dal", protein: 4, x: 310, y: 192 },
  { dish: "Sabzi", swap: "add tofu", protein: 7, x: 90, y: 192 },
] as const;
type Katori = (typeof KATORIS)[number];
const CARD_WIDTH = 232;
const CARD_HEIGHT = 118;
const IN_VIEW = 205; // degrees: the part of the plate that is never cropped

export function Thali() {
  const [active, setActive] = useState<Katori | null>(null);
  const [card, setCard] = useState<CSSProperties>({});
  const root = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);

  // The plate stops while a katori is open, so its card can stay where it was placed.
  function open(katori: Katori, zone: Element) {
    const box = root.current!.getBoundingClientRect(), z = zone.getBoundingClientRect();
    const centre = z.left + z.width / 2;
    // The turned circle's box is bigger than the circle, so measure up from its middle.
    const rim = z.top + z.height / 2 - (plate.current!.offsetWidth * 48) / 400;
    const top = Math.max(rim - CARD_HEIGHT - 8, 8);
    const left = Math.min(Math.max(centre - CARD_WIDTH / 2, 12), document.documentElement.clientWidth - CARD_WIDTH - 12);
    setCard({ left: left - box.left, top: top - box.top, "--point": `${Math.min(Math.max(centre - left, 22), CARD_WIDTH - 22)}px` } as CSSProperties);
    setActive(katori);
  }

  /** Keyboard: turn the plate so the katori is on the side you can see, then open it. */
  function focus(katori: Katori, zone: Element) {
    if (!zone.matches(":focus-visible")) return;
    const spin = plate.current!.getAnimations()[0];
    const duration = Number(spin?.effect?.getTiming().duration);
    if (spin && duration) {
      const at = (Math.atan2(katori.y - 200, katori.x - 200) * 180) / Math.PI;
      spin.currentTime = (((IN_VIEW - at + 720) % 360) / 360) * duration;
    }
    open(katori, zone);
  }

  useEffect(() => {
    if (!active) return;
    const close = () => setActive(null);
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) close(); };
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", close);
    };
  }, [active]);

  return (
    <div className={`thali${active ? " is-open" : ""}`} ref={root} onPointerLeave={(e) => { if (e.pointerType === "mouse") setActive(null); }}>
      <div className="thali__crop">
        <div className="thali__plate" ref={plate}>
          <img src={illustration("thali")} alt="A steel thali with dal, sabzi, palak paneer, rice, a folded roti and salad" width={1200} height={1200} fetchPriority="high" />
          <svg className="thali__zones" viewBox="0 0 400 400" role="group" aria-label="Tap a katori to see a swap">
            <defs>
              {/* Brightest at the katori's rim, so the light sits behind it */}
              <radialGradient id="thali-light">
                <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.12" />
                <stop offset="0.24" stopColor="#ffdca0" stopOpacity="0.24" />
                <stop offset="0.42" stopColor="#ffdf9f" stopOpacity="0.72" />
                <stop offset="0.6" stopColor="#ffd183" stopOpacity="0.46" />
                <stop offset="0.8" stopColor="#ffc468" stopOpacity="0.15" />
                <stop offset="1" stopColor="#ffbe5c" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle className="thali__dim" cx="200" cy="200" r="190" />
            {KATORIS.map((k) => (
              <circle key={k.dish} className={`thali__light${k === active ? " is-on" : ""}`} cx={k.x} cy={k.y} r="138" fill="url(#thali-light)" />
            ))}
            {KATORIS.map((k) => (
              <circle
                key={k.dish} className="thali__zone" cx={k.x} cy={k.y} r="54"
                role="button" tabIndex={0} aria-expanded={k === active}
                aria-label={`${k.dish}: ${k.swap}, ${k.protein} grams more protein a serving`}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") open(k, e.currentTarget); }}
                onClick={(e) => open(k, e.currentTarget)}
                onFocus={(e) => focus(k, e.currentTarget)}
                onBlur={() => setActive(null)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" && e.key !== " ") return;
                  e.preventDefault();
                  if (k === active) setActive(null); else open(k, e.currentTarget);
                }}
              />
            ))}
          </svg>
        </div>
      </div>
      {active && (
        <div className="thali__card" style={{ ...card, width: CARD_WIDTH }} key={active.dish} aria-hidden="true">
          <p className="thali__dish">{active.dish}</p>
          <p>{active.swap[0]?.toUpperCase() + active.swap.slice(1)}</p>
          <p><span className="badge">+{active.protein} g protein</span></p>
        </div>
      )}
    </div>
  );
}
