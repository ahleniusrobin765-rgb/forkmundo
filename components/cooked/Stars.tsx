/** Five stars, filled as far as `value` says. Drawn in cooked.css. */
export function Stars({ value, label }: { value: number; label: string }) {
  return <span className="stars" role="img" aria-label={label} style={{ "--fill": `${value * 20}%` } as React.CSSProperties} />;
}
