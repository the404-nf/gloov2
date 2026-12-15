import { merged, released as storyReleased, type Story } from "../agent/story.ts";
import { useStory } from "../agent/useStory.ts";
import { released, type Release } from "../data/releases.ts";
import { nextReleaseOf, type Proposal, type Review } from "./store.ts";
import { useReview } from "./useReview.ts";

export type NextRow = { version: string; line: string; when: string; route: string };

/** The Releases list from the same store as the release pages: 5.3.0 and 5.4.0 join the top once the story releases them. */
export function releaseState(p: Proposal, r: Review, s: Story) {
  const nx = nextReleaseOf(p, r);
  const route = "/releases/" + nx.v;
  const out54 = storyReleased(s);
  // 5.3.0 ships by itself on Thursday at 10:00, so once the story releases 5.4.0 at 16:00 it is out too.
  const out53 = nx.kind !== "" && (r.released || out54);
  const r53: Release = {
    version: nx.v, line: nx.btn ? p.name : nx.inc[0]?.title ?? "", date: "4 Dec", year: 2026, kind: nx.kind || "patch",
    keys: nx.inc.map((i) => `${i.object} ${i.title}`).join(" "), changed: nx.inc.map((i) => `${i.object.toLowerCase()}${i.ver ? " " + i.ver : ""}`), do: "nothing",
    note: nx.kind === "major" ? "Major. A variant was renamed." : nx.btn ? "iOS has not shipped it yet" : undefined, notOn: nx.btn ? ["ios"] : undefined, route,
  };
  const r54: Release = {
    version: "5.4.0", line: "Button gains a Destructive variant", date: "4 Dec", year: 2026, kind: "minor", keys: "destructive danger delete button variant color role",
    changed: ["component.button 2.5.0", "token.action.danger"], do: "use it only behind a confirm step", notOn: ["ios"], note: "iOS has not shipped it yet", route: "/releases/5.4.0",
  };
  const list = [...(out54 ? [r54] : []), ...(out53 ? [r53] : []), ...released];
  const current = out54 ? "5.4.0" : out53 ? nx.v : "5.2.0";
  let next: NextRow | null = null;
  if (!out53) { if (nx.kind) next = { version: nx.v, line: `A ${nx.kind} release. ${nx.inc.length} change${nx.inc.length === 1 ? "" : "s"} merged so far.`, when: "Thursday at 10:00", route }; }
  else if (merged(s) && !out54) next = { version: "5.4.0", line: "A minor release. 2 changes merged so far.", when: "Thursday at 16:00", route: "/releases/5.4.0" };
  return { list, current, next, nextRoute: route, nextVersion: nx.v };
}

export function useReleases() {
  const { proposal, review } = useReview();
  const { story } = useStory();
  return releaseState(proposal, review, story);
}
