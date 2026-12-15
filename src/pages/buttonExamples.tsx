import type { ReactNode } from "react";
import { Button } from "../components/Button.tsx";
import { DdLabel } from "../components/Calm.tsx";

/** Do and don't examples of Button, made with the real component so they follow every theme and never go stale.
 *  Shared by the Guidelines tab and the guidelines editor. Keyed by rule id. */
export type Example = { do: ReactNode; doTxt: string; dont: ReactNode; dontTxt: string };
const B = (p: Parameters<typeof Button>[0]) => <Button tabIndex={-1} {...p} />;
export const BUTTON_EXAMPLES: Record<string, Example> = {
  "btn.one-primary": {
    do: <>{B({ variant: "ghost", children: "Cancel" })}{B({ variant: "primary", children: "Publish" })}</>, doTxt: "One primary, the rest step back.",
    dont: <>{B({ variant: "primary", children: "Save draft" })}{B({ variant: "primary", children: "Publish" })}</>, dontTxt: "Two primaries compete, and the person has to stop and read.",
  },
  "btn.verb-label": {
    do: B({ variant: "primary", children: "Publish release" }), doTxt: "Says what happens.",
    dont: B({ variant: "primary", children: "OK" }), dontTxt: "Makes the person reread the question.",
  },
};

/** A do and a don't side by side: each a green or red frame with the example, and a caption with its mark. */
export function DoDont({ ex, theme }: { ex: Example; theme: string }) {
  const frame = (k: "do" | "dont", c: ReactNode) => <div className="ex ddf" data-dd={k} data-mode="light" data-ds-theme={theme}>{c}</div>;
  return (
    <div className="dd">
      <figure>{frame("do", ex.do)}<figcaption><DdLabel k="do" />{ex.doTxt}</figcaption></figure>
      <figure>{frame("dont", ex.dont)}<figcaption><DdLabel k="dont" />{ex.dontTxt}</figcaption></figure>
    </div>
  );
}
