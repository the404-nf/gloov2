import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "./Button.tsx";
import { Icon } from "./Icon.tsx";
import "./dialog.css";

/** Modal on the native dialog element: focus trap, Escape and inert background for free. */
export function Dialog({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="g-dialog" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }} aria-label={title}>
      {open && <>
        <header><h3 className="t-title-3">{title}</h3><Button variant="quiet" size="sm" aria-label="Close" leadingIcon={<Icon name="close" />} onClick={onClose} /></header>
        <div className="g-dialog-body">{children}</div>
      </>}
    </dialog>
  );
}
