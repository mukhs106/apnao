const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Each digit rolls to its new value when `value` changes. Pair it with the same number in text for screen readers. */
export function RollingNumber({ value }: { value: number }) {
  return (
    <span className="roll" aria-hidden="true">
      {[...String(value)].map((digit, i) => (
        <span className="roll__digit" key={i}>
          <span className="roll__strip" style={{ transform: `translateY(${-10 * Number(digit)}%)` }}>
            {DIGITS.map((n) => <span key={n}>{n}</span>)}
          </span>
        </span>
      ))}
    </span>
  );
}
