import { useEffect, useRef, type ReactNode } from "react";
import "./popover.css";

/** A floating panel under its trigger. Closes on outside click and Escape. Menus, the theme picker,
 *  the attention list and the accessibility control all use it. */
export function Popover({ open, onClose, children, align = "start", width, className, at }: {
  open: boolean; onClose: () => void; children: ReactNode; align?: "start" | "end" | "stretch"; width?: number; className?: string;
  /** Fixed to the viewport under this box, for a trigger inside a scrolling area that would clip the panel. */ at?: DOMRect | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { const p = ref.current?.parentElement; if (p && !p.contains(e.target as Node)) onClose(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [open, onClose]);
  if (!open) return null;
  return <div ref={ref} className={["g-pop", className].filter(Boolean).join(" ")} data-align={align} style={at ? { position: "fixed", top: at.bottom, left: at.left, right: "auto", width: at.width } : width ? { width } : undefined}>{children}</div>;
}

export function MenuLabel({ children }: { children: ReactNode }) { return <div className="g-menu-label">{children}</div>; }
export function MenuSep() { return <hr className="g-menu-sep" />; }
export function MenuItem({ children, meta, selected, onSelect }: { children: ReactNode; meta?: ReactNode; selected?: boolean; onSelect?: () => void }) {
  return (
    <button type="button" className="g-menu-item" data-selected={selected || undefined} onClick={onSelect}>
      {children}{meta !== undefined && <small>{meta}</small>}
    </button>
  );
}
