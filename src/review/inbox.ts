// Every open proposal in Roda, sorted by what it asks of the viewer. One source for the sidebar count,
// the Proposals list and the Button page, so the three never disagree.
import { anaOwes, merged, released as agentReleased, type Story } from "../agent/story.ts";
import type { Review, Viewer } from "./store.ts";

export type Group = "you" | "yours" | "other";
export type Entry = { id: string; title: string; object: string; from: string; when: string; status: string; tone?: "you" | "warn"; group: Group; href?: string };

export function inbox(viewer: Viewer, name: string, r: Review, s: Story): Entry[] {
  const ana = viewer === "ana";
  const out: Entry[] = [];

  // Leandro's hover change, from Canvas.
  if (!(r.approved && r.released)) {
    const status = r.approved ? "Merged, ships Thursday" : ana ? (r.conflict ? "Ready to approve" : "1 conflict to settle") : "Waiting on Ana";
    out.push({ id: "mine", title: name, object: "Button", from: "Leandro", when: "today", status, tone: ana && !r.approved ? "you" : undefined,
      group: ana ? (r.approved ? "other" : "you") : "yours", href: "/proposals/current" });
  }

  // The agent's Destructive Button: the role is Leandro's, the variant Ana's, after the role.
  if (s.step >= 3 && !agentReleased(s)) {
    const leoTurn = !s.roleOk, anaTurn = anaOwes(s) && s.roleOk;
    const mine = ana ? anaTurn : leoTurn;
    const status = merged(s) ? "Merged, ships Thursday" : mine ? (ana ? "Approve the variant" : "Approve the role")
      : s.step === 3 && s.asked ? "Waiting on the agent" : !s.roleOk ? "Waiting on Leandro" : "Waiting on Ana";
    out.push({ id: "p-142", title: "Add a Destructive Button", object: "Button", from: "Checkout team agent", when: s.step >= 4 ? "on Tuesday" : "today", status,
      tone: mine ? "you" : undefined, group: mine ? "you" : "other", href: "/proposals/p-142" });
  }

  // Seeded proposals, not built end to end.
  const seed: Omit<Entry, "group">[] = [
    { id: "loading", title: "Add loading state", object: "Button", from: "Ana", when: "2 hours ago", status: ana ? "Waiting on Leandro" : "Review", tone: ana ? undefined : "you" },
    { id: "rename", title: "Rename ghost to subtle", object: "Button", from: "Marco", when: "yesterday", status: ana ? "In review" : "Review", tone: ana ? undefined : "you" },
    { id: "radius", title: "Radius 8 to 6", object: "Button", from: "Figma", when: "5 hours ago", status: "Conflict, with Marco", tone: "warn" },
    { id: "ghost", title: "Stronger ghost hover", object: "Button", from: "Lint agent for Marco", when: "3 hours ago", status: "In review" },
    { id: "verb", title: "Verb label examples in docs", object: "Button", from: "Writer agent for Ana", when: "yesterday", status: "In review" },
  ];
  for (const e of seed) {
    const group: Group = e.id === "loading" ? (ana ? "yours" : "you") : e.id === "rename" && !ana ? "you" : "other";
    out.push({ ...e, group });
  }
  if (!ana) out.push({ id: "confirm", title: "Destructive confirm pattern", object: "Patterns", from: "Leandro", when: "2 days ago", status: "Draft, only you see it", group: "yours" });
  return out;
}

export const waitingOnYou = (es: Entry[]) => es.filter((e) => e.group === "you");
