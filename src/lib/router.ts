import { useEffect, useState } from "react";

/** Where the prototype opens with no page in the link: the sign in page, which leads to the organization home
 *  (Leandro, 10 Dec: no onboarding at the start for now). */
export const START_ROUTE = "/sign-in";

/** Hash routes, so the static build works from any folder or link. */
export function useRoute(): string {
  const read = () => { const h = location.hash.replace(/^#/, ""); return h && h !== "/" ? h : START_ROUTE; };
  const [r, setR] = useState(read);
  useEffect(() => { const f = () => setR(read()); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  return r;
}
export const go = (route: string) => { location.hash = route; };
