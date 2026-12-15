import { t as tr } from "../i18n/t.ts";
// Search or ask: one field, two jobs. It finds a page by its name, and hands a question to Ask Gloo. Handoff 9.
import { componentGroups, people, principles, semantic } from "./system.ts";
import { decisions } from "./decisions.ts";
import { journeys } from "./journeys.ts";
import { patternGroups } from "./patterns.ts";
import { assetGroups } from "./ai.ts";
import { personRoute } from "./people.ts";

export type Hit = { name: string; line: string; kind: string; route?: string };

const COMP_ROUTES: Record<string, string> = { Button: "/components/button", "Product card": "/components/product-card", Input: "/components/input", Menu: "/components/menu" };

/** Every page with a name, best known first. Built from the demo data, so new pages show up by themselves. */
export const index: Hit[] = [
  ...componentGroups.flatMap((g) => g.items.map((c) => ({ name: c.name, line: c.sub, kind: "Component", route: COMP_ROUTES[c.name] }))),
  ...semantic.flatMap(([, xs]) => xs.map(([name, path, line]) => ({ name, line, kind: "Token", route: `/foundations/color/${path}` }))),
  { name: "Primary action", line: "The fill of the primary Button", kind: "Token", route: "/foundations/color/action.primary.background" },
  ...principles.map((p) => ({ name: p.say, line: p.level === "always" ? "A must" : "A should", kind: "Principle", route: p.id === "one-primary" ? "/principles/one-primary" : "/principles" })),
  ...decisions.map((d) => ({ name: d.title, line: `About ${d.about.join(" and ")}`, kind: "Decision", route: `/decisions/${d.id}` })),
  ...patternGroups.flatMap((g) => g.items.map((p) => ({ name: p.name, line: p.line, kind: "Pattern", route: p.route }))),
  ...journeys.map((j) => ({ name: j.name, line: j.line, kind: "Journey", route: j.route })),
  ...assetGroups.flatMap((g) => g.items.map((a) => ({ name: a.name, line: a.line, kind: g.title === "Knowledge" ? "Knowledge" : g.title === "Skills" ? "Skill" : "Sub-agent", route: a.route }))),
  ...people.map((p) => ({ name: p.name, line: p.role ?? "", kind: "Person", route: personRoute(p.name) })),
  { name: "Logo", line: "The Ginga logo and how to use it", kind: "Brand", route: "/brand/logo" },
  { name: "Tone of voice", line: "How Ginga sounds", kind: "Brand", route: "/brand/voice" },
  { name: "Add a Destructive Button", line: "In review", kind: "Proposal", route: "/proposals/p-142" },
  { name: "Stronger hover on Secondary and Ghost", line: "Button, in review", kind: "Proposal", route: "/proposals" },
];

/** The four searches and asks the preview shows under Recent. Only you see them. */
export const recent: { text: string; ask: boolean }[] = [
  { text: "button", ask: false }, { text: "Which button do I use to delete?", ask: true },
  { text: "primary action", ask: false }, { text: "How big is a touch target?", ask: true },
];

const QWORDS = /^(which|how|what|when|where|why|who|can|do|does|is|are|should|qual|quais|como|o que|quando|onde|por que|quem|posso|pode|temos|tem|devo)\b/;
/** A question mark, or a first word such as which or how, makes it a question. */
export const isQuestion = (q: string) => /\?\s*$/.test(q.trim()) || QWORDS.test(q.trim().toLowerCase());

/** The fixed rows of the preview, for its two typed examples. */
const FIXED: Record<string, string[]> = {
  button: ["Button", "Icon button", "Primary action", "One primary action per view", "Stronger hover on Secondary and Ghost", "Controls take their corner from the theme"],
  question: ["Button", "Confirm", "Add a Destructive Button"],
};
const byName = (n: string) => index.find((h) => h.name === n)!;

/** A name: one flat list, best match first, at most six pages, then "Ask Gloo about". A question: pages that may help, at most three. */
export function search(q: string): { question: boolean; hits: Hit[] } {
  const t = q.trim().toLowerCase();
  const question = isQuestion(q);
  if (!t) return { question, hits: [] };
  const fixed = FIXED[t] ?? (t === "botão" || t === "botao" ? FIXED.button : undefined);
  if (!question && fixed) return { question, hits: fixed.map(byName) };
  if (question && /delete|destructive|exclu|apag|destrut/.test(t)) return { question, hits: FIXED.question.map(byName) };
  const words = question ? t.replace(/[?.,]/g, " ").split(/\s+/).filter((w) => w.length > 3 && !QWORDS.test(w)) : [t];
  const score = (h: Hit) => {
    // The English source and, in Portuguese, its translation: a query in either language finds the page.
    const n = h.name.toLowerCase(), l = `${h.line} ${tr(h.name)} ${tr(h.line)}`.toLowerCase();
    const np = tr(h.name).toLowerCase();
    return Math.max(...words.map((w) => (n === w || np === w ? 4 : n.startsWith(w) || np.startsWith(w) ? 3 : n.includes(w) || np.includes(w) ? 2 : l.includes(w) ? 1 : 0)));
  };
  const hits = index.map((h) => [h, score(h)] as const).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).map(([h]) => h);
  return { question, hits: hits.slice(0, question ? 3 : 6) };
}
