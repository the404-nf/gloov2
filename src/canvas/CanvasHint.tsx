import { Button } from "../components/Button.tsx";
import { CANVAS_HINT } from "../data/onboarding.ts";
import { useOnboard } from "../system/useOnboard.ts";

/** The one hint in Gloo: a line above any Canvas the first time a person opens one. It pushes the Canvas down and never returns after "Got it". */
export function CanvasHint() {
  const { hintSeen, seeHint } = useOnboard();
  if (hintSeen) return null;
  return <div className="chint" role="note"><span>{CANVAS_HINT}</span><Button variant="quiet" size="sm" onClick={seeHint}>Got it</Button></div>;
}
