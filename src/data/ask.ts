import { t } from "../i18n/t.ts";
// Ask Gloo: a chat in a panel beside the page, answered by the Roda guide agent. Handoff 8.
// Answers are fixed in the prototype. Past chats are private to the person.

import { AROUND, AROUND_NEXT, AROUND_Q, AROUND_ROLE, GUIDE_ANSWERS } from "./onboarding.ts";
import type { Role } from "./system.ts";

export type Link = [string, string?];
export type Turn = { q: string; a: string; from: Link[]; missing?: string; /** Paragraphs with **bold** and [links](/route), in place of a. */ rich?: string[]; /** Questions to ask next. */ next?: string[] };
export type Chat = { id: string; page: string; when: string; turns: Turn[] };

const T = {
  delete: { q: "Which button do I use to delete something?", a: "Roda has no destructive button yet. Use the secondary Button inside the Confirm pattern. A destructive variant is in review.",
    from: [["Button", "/components/button"], ["Confirm pattern"], ["Proposal: Add a Destructive Button", "/proposals/p-142"]] },
  cancel: { q: "And to cancel inside that confirm?", a: "The Ghost Button, placed before the secondary one.", from: [["Confirm pattern"]] },
  date: { q: "Do we have a date picker?", a: "No. Roda has no date picker, and nobody has proposed one. The closest is Input with the date type.",
    from: [["Input", "/components/input"], ["Components", "/components"]], missing: "Add a Date picker" },
  used: { q: "Where is Button used?", a: "In every Ginga product, and in every pattern with an action. Relationships, on its page, lists them all.",
    from: [["Button, Relationships", "/components/button"]] },
  changed: { q: "What changed in version 2.4.0?", a: "The ghost Button's hover is stronger in dark mode. It ships with Roda 5.3.0.",
    from: [["Button", "/components/button"], ["Releases", "/releases"]] },
  focus: { q: "Why is the focus ring locked?", a: "So keyboard focus looks the same in every theme. It is Info blue everywhere, and a theme cannot change it.",
    from: [["Focus ring", "/foundations/color/focus.ring"], ["Decision", "/decisions/focus-blue"]] },
  gray: { q: "Which neutral for secondary text in dark?", a: "Use Secondary text. In Ginga it is areia.300 in dark and areia.600 in light, and each theme picks its own, so you never pick the neutral yourself.",
    from: [["Secondary text", "/foundations/color/text.secondary"], ["Color", "/foundations/color"]] },
  touch: { q: "How big is a touch target?", a: "At least 44 by 44 pixels on a phone, even when the control looks smaller. The area around it counts.",
    from: [["Everyone can use it", "/principles"], ["Button", "/components/button"]] },
} satisfies Record<string, Turn>;

/** The past chats in the preview, newest first. */
export const pastChats: Chat[] = [
  { id: "delete", page: "On Button", when: "Today", turns: [T.delete, T.cancel] },
  { id: "date", page: "On Components", when: "Yesterday", turns: [T.date] },
  { id: "focus", page: "On Button, in Canvas", when: "2 Dec", turns: [T.focus] },
  { id: "gray", page: "On Color", when: "28 Nov", turns: [T.gray] },
  { id: "touch", page: "On Button", when: "26 Nov", turns: [T.touch] },
];
/** The past chat that starts with this question, to open it again. */
export const chatFor = (q: string) => pastChats.find((c) => c.turns[0].q.replace(/ something\?$/, "?") === q || c.turns[0].q === q);

/** The chip and the suggested questions follow the page. Button has its own; elsewhere they are generic. */
export function askScope(page: string): { chip: string; suggestions: string[] } {
  if (page === "Button") return { chip: "Button", suggestions: [T.delete.q, T.used.q, T.changed.q] };
  return { chip: page, suggestions: [T.delete.q, T.date.q, T.gray.q] };
}

/** Fixed answers. A question it does not recognise gets an honest line, not an invented answer. */
export function answer(q: string, role: Role = "Owner"): Turn {
  if (q.trim().toLowerCase() === AROUND_Q.toLowerCase() || q.trim().toLowerCase() === t(AROUND_Q).toLowerCase()) return { q: AROUND_Q, a: "", from: [], rich: [...AROUND, AROUND_ROLE[role]], next: AROUND_NEXT };
  const guide = GUIDE_ANSWERS[q.trim()] ?? GUIDE_ANSWERS[Object.keys(GUIDE_ANSWERS).find((k) => t(k) === q.trim()) ?? ""];
  if (guide) return { q: q.trim(), a: "", from: [], rich: [guide(role)] };
  const tl = q.toLowerCase();
  // English and Portuguese words, so a question typed in either language finds its answer.
  const pick = /cancel/.test(tl) ? T.cancel : /delete|destructive|remove|exclu|apag|destrut/.test(tl) ? T.delete : /date|data/.test(tl) ? T.date : /where.*used|used where|onde.*usad/.test(tl) ? T.used
    : /2\.4|changed|new in|mudou/.test(tl) ? T.changed : /focus|foco/.test(tl) ? T.focus : /touch|target|toque/.test(tl) ? T.touch : /gr[ae]y|secondary text|neutro|texto secund/.test(tl) ? T.gray : null;
  return pick ? { ...pick, q } : { q, a: "In this prototype I only know a few answers. Try one of the suggested questions, or ask about deleting, a date picker, or the focus ring.", from: [] };
}
