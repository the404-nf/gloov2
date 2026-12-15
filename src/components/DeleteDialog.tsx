import { useState } from "react";
import { Button } from "./Button.tsx";
import { Dialog } from "./Dialog.tsx";
import "./dialog.css";

import { confirmsName } from "../lib/confirm.ts";

/** Deleting something for good: a destructive button, enabled only when its name is typed exactly. Used for every delete that cannot be undone. */
export function DeleteDialog({ name, what, note, open, onClose, onDelete }: { name: string; what: string; note: string; open: boolean; onClose: () => void; onDelete: () => void }) {
  const [typed, setTyped] = useState("");
  const ok = confirmsName(typed, name);
  return (
    <Dialog open={open} title={`Delete ${name}`} onClose={onClose}>
      <div className="g-del">
        <p>{what}</p>
        <label className="g-del-f"><span>Type {name} to confirm</span><input type="text" autoComplete="off" spellCheck={false} value={typed} onChange={(e) => setTyped(e.target.value)} /></label>
        <div className="g-del-foot">
          <span>{note}</span>
          <span className="g-del-b"><Button onClick={onClose}>Cancel</Button><Button variant="danger" disabled={!ok} onClick={onDelete}>Delete {name}</Button></span>
        </div>
      </div>
    </Dialog>
  );
}
