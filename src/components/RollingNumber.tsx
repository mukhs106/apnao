/** Rolls from one number to another, digit by digit. Both need the same number of digits. */
export function RollingNumber({ from, to }: { from: number; to: number }) {
  const before = String(from);
  return (
    <span className="roll" aria-hidden="true">
      {[...String(to)].map((digit, i) => (
        <span className="roll__digit" key={i}>
          <span className="roll__strip" style={{ animationDelay: `${600 + i * 60}ms` }}>
            <span>{digit}</span>
            <span>{before[i]}</span>
          </span>
        </span>
      ))}
    </span>
  );
}
