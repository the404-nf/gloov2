import type { ReactNode } from "react";
import "./chip.css";

/** Token or object name in mono. As a link it gets hover and focus (backlog: chip-as-link). */
export function Chip({ children, onClick, strike }: { children: ReactNode; onClick?: () => void; strike?: boolean }) {
  if (onClick) return <button type="button" className="g-chip" data-link onClick={onClick}>{children}</button>;
  return <span className="g-chip" data-strike={strike || undefined}>{children}</span>;
}
