/** Areas the slice doesn't cover yet. Honest about it, one line. */
export function Placeholder({ title }: { title: string }) {
  return (
    <div className="page">
      <h1 className="t-title-1">{title}</h1>
      <p className="muted">Not in the prototype yet. The Button slice comes first: open Components, then Button.</p>
    </div>
  );
}
