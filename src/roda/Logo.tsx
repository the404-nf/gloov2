// Ginga's logo, copied from the approved sheet (handoff 15): the wordmark and the G alone, drawn with strokes.
// One wordmark for all three themes. Ginga Joga leans it 12 degrees and adds "Joga"; Ginga Rua adds "Rua".
import "./roda.css";

const G = "M92 10H50A40 40 0 0 0 50 90H62A22 22 0 0 0 84 68V46H54";

/** The wordmark, in the current text color. */
export function Wordmark({ lean, className }: { lean?: boolean; className?: string }) {
  return (
    <svg className={["rd-wm", className].filter(Boolean).join(" ")} data-lean={lean || undefined} viewBox="0 0 436 100" role="img" aria-label="Ginga">
      <g fill="none" stroke="currentColor" strokeWidth="20" strokeLinejoin="round">
        <path d={G} /><path d="M118 0V110" /><path d="M152 110V45A35 35 0 0 1 222 45V110" />
        <path transform="translate(246 0)" d={G} /><path d="M346 114L385 12L424 114" />
      </g>
    </svg>
  );
}

/** The G alone, the small mark. */
export function GMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-16 -16 130 132" aria-hidden>
      <path fill="none" stroke="currentColor" strokeWidth="20" strokeLinejoin="round" d={G} />
    </svg>
  );
}

export type Brand = "ginga" | "joga" | "rua";
/** A lockup: the wordmark, leaning for Joga, with the sub-brand's word in its theme's title face. */
export function Lockup({ brand, size = "md" }: { brand: Brand; size?: "sm" | "md" | "lg" }) {
  return (
    <span className="rd-lock" data-brand={brand} data-size={size}>
      <Wordmark lean={brand === "joga"} />
      {brand !== "ginga" && <b className="rd-title">{brand === "joga" ? "Joga" : "Rua"}</b>}
    </span>
  );
}

/** The design infrastructure's square in the sidebar and the switcher: the G on Limão. */
export function RodaSquare({ small }: { small?: boolean }) {
  return <span className="logo rd-sq" data-small={small || undefined}><GMark /></span>;
}
