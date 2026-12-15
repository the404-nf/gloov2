import type { ReactNode } from "react";
import "./badge.css";

export type Tone = "neutral" | "accent" | "info" | "success" | "warning" | "danger";

/** Status label. Hugs its content; give the column a fixed width where list text must align. */
export function Badge({ tone = "neutral", dot, children }: { tone?: Tone; dot?: boolean; children: ReactNode }) {
  return (
    <span className="g-badge" data-tone={tone}>
      {dot && <span className="g-badge-dot" />}
      {children}
    </span>
  );
}
