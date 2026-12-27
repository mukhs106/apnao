const POINTS = 40;
const SIZE = 400;

/** One closed, smooth curve. Each ring drifts slightly from the last, like onion layers or contour lines. */
function ringPath(radius: number, drift: number): string {
  const points = Array.from({ length: POINTS }, (_, i) => {
    const angle = (i / POINTS) * Math.PI * 2;
    const wobble = 1 + 0.07 * Math.sin(2 * angle + drift) + 0.045 * Math.sin(3 * angle - drift * 1.7) + 0.02 * Math.sin(5 * angle + drift * 2.3);
    return [radius * wobble * Math.cos(angle), radius * wobble * Math.sin(angle)] as const;
  });
  const middle = (i: number) => {
    const [ax, ay] = points[i % POINTS]!;
    const [bx, by] = points[(i + 1) % POINTS]!;
    return `${((ax + bx) / 2).toFixed(1)} ${((ay + by) / 2).toFixed(1)}`;
  };
  const curves = points.map((_, i) => {
    const [x, y] = points[(i + 1) % POINTS]!;
    return `Q${x.toFixed(1)} ${y.toFixed(1)} ${middle(i + 1)}`;
  });
  return `M${middle(0)}${curves.join("")}Z`;
}

/** Decorative texture. See "Rings" in src/design-language.md. */
export function Rings({ count, className = "" }: { count: number; className?: string }) {
  return (
    <svg className={`rings ${className}`} viewBox={`${-SIZE} ${-SIZE} ${SIZE * 2} ${SIZE * 2}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <path key={i} d={ringPath(((i + 1) / count) * SIZE * 0.86, i * 0.16)} style={{ animationDelay: `${i * 60}ms` }} />
      ))}
    </svg>
  );
}
