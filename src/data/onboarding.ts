// Onboarding (handoff 14): no tour. Setup, "Start here" by role, Ask Gloo as the guide, one hint in Canvas.
import type { Role } from "./system.ts";

// ---------- Setup ----------
export type Place = "figma" | "code" | "docs" | "nowhere";
export const PLACES: [Place, string, string][] = [
  ["figma", "Figma", "Libraries with components and variables"],
  ["code", "Code", "A repository on GitHub or GitLab"],
  ["docs", "Documentation", "Storybook, zeroheight or a site of your own"],
  ["nowhere", "Nowhere yet", "Start with an empty system and build it here"],
];
/** "Nowhere yet" clears the other three, and any of the three clears "Nowhere yet" (Leandro, 8 Dec). */
export function togglePlace(chosen: Place[], p: Place): Place[] {
  if (chosen.includes(p)) return chosen.filter((x) => x !== p);
  return p === "nowhere" ? ["nowhere"] : [...chosen.filter((x) => x !== "nowhere"), p];
}
export const CONNECTED: Record<Exclude<Place, "nowhere">, [string, string, boolean]> = {
  figma: ["Figma", "Ginga Design System, 2 libraries", true],
  code: ["Code", "ginga/roda-web and ginga/roda-ios", true],
  docs: ["Documentation", "storybook.ginga.example", false],
};
export const FOUND: [string, string, string][] = [
  ["Tokens", "124 colors, 36 type styles and 22 spacing values", "From Figma"],
  ["Components", "43, and 37 of them match between Figma and code", "Both"],
  ["Themes", "Ginga, Ginga Joga and Ginga Rua", "From Figma"],
  ["Guidelines", "41 pages, attached to their components", "From Storybook"],
];
export const LOOK_LATER: [string, string][] = [
  ["6 components", "Are in Figma and not in code"], ["12 colors", "Are used only once"], ["No principles", "Gloo can draft them from your guidelines, for you to review"],
];

// ---------- Start here ----------
export type Job = { id: string; name: string; line: string; button: string; to: string };
export type Who = { name: string; role: Role; looks?: string };
const first = (n: string) => n.split(" ")[0];
const andList = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** One line under the title while "Start here" shows. */
export function greeting(w: Who) {
  if (w.role === "Owner") return "Roda is in Gloo.";
  if (w.role === "Maintainer" && w.looks) return `Welcome, ${first(w.name)}. You are a Maintainer of ${andList(w.looks.split(", "))}.`;
  return `Welcome, ${first(w.name)}. You are a ${w.role} here.`;
}

/** Three real first jobs by role. "to" is a route, or an action: "ask:<question>", "search". */
export function jobsFor(w: Who, waiting: number): Job[] {
  const connect: Job = { id: "connect", name: "Connect your AI tool", line: "Claude, Cursor or another, with one address", button: "Connect", to: "/integrations" };
  if (w.role === "Owner") return [
    { id: "invite", name: "Invite your team", line: "The people who look after components and tokens", button: "Invite", to: "/team/invite" },
    connect,
    { id: "health", name: "Look at what needs a look", line: "3 things Gloo found while reading", button: "Open Health", to: "/health" },
  ];
  if (w.role === "Contributor") return [
    { id: "travel", name: "See how a change travels", line: "One released proposal, from idea to release", button: "Open it", to: "/proposals/p-142" },
    { id: "propose", name: "Propose a first change", line: "Start small, with a guideline of a component you know", button: "Choose", to: "/components" },
    connect,
  ];
  if (w.role === "Reader") return [
    { id: "find", name: "Find a component", line: "Search or ask, at the top of the sidebar", button: "Search", to: "search" },
    { id: "ask", name: "Ask Gloo a question", line: "Such as “Which button deletes something?”", button: "Ask", to: "ask:Which button deletes something?" },
    { id: "follow", name: "Follow what you use", line: "Gloo tells you when it changes", button: "Choose", to: "/account" },
  ];
  const looks = w.looks ? w.looks.split(", ") : [];
  return [
    ...(waiting > 0 ? [{ id: "review", name: "Review what waits on you", line: `${waiting} proposal${waiting === 1 ? "" : "s"} for Button`, button: "Open", to: "/proposals" }] : []),
    ...(looks.length ? [{ id: "read", name: "Read what you look after", line: andList(looks), button: `Open ${looks[0]}`, to: looks[0] === "Button" ? "/components/button" : "/components" }] : []),
    { id: "reach", name: "Choose how Gloo reaches you", line: "Slack, email, and how often", button: "Choose", to: "/account" },
  ];
}
export type StartState = { done: string[]; hidden: boolean };
/** The section leaves when hidden or when every job is done. */
export const showsStart = (s: StartState | undefined, jobs: Job[]) => !s?.hidden && jobs.some((j) => !s?.done.includes(j.id));

// ---------- Ask Gloo as the guide ----------
export const AROUND_Q = "Show me around";
/** Paragraphs with **bold** and [links](/route). The last one follows the role. */
export const AROUND = [
  "Roda has three parts.",
  "**The design system.** [Foundations](/foundations) are the tokens, [Components](/components) are built from them, and [Patterns](/patterns) solve a whole problem.",
  "**What supports it.** [Brand](/brand), and the [AI assets](/ai-assets) that agents use.",
  "**How it changes.** Every change is a [proposal](/proposals). Approved ones leave in a [release](/releases), and the [record](/record) keeps all of it.",
];
export const AROUND_ROLE: Record<Role, string> = {
  Reader: "You are a Reader, so you can read everything and ask. A good first step is to open [Button](/components/button) and see when to use each kind.",
  Contributor: "You are a Contributor, so you can propose. A good first step is to open [Button](/components/button) and read its guidelines.",
  Maintainer: "You are a Maintainer, so you can propose and approve what you look after. A good first step is to open [Proposals](/proposals) and see what waits on you.",
  Owner: "You are an Owner, so you can approve anything and release. A good first step is to open [Health](/health) and see what Gloo found.",
};
export const AROUND_NEXT = ["What can I do here?", "How does a change get released?", "Who looks after Button?"];
export const GUIDE_ANSWERS: Record<string, (r: Role) => string> = {
  "What can I do here?": (r) => ({
    Reader: "You can read everything in Roda and ask me about it. To propose a change, an Owner can make you a Contributor in [Team](/team).",
    Contributor: "You can read everything and propose a change to anything. A Maintainer or an Owner reviews it. See your role in [Team](/team).",
    Maintainer: "You can propose a change to anything, and approve proposals on what you look after. Releasing is for Owners. See your role in [Team](/team).",
    Owner: "You can approve anything, release Roda and change roles in [Team](/team).",
  })[r],
  "How does a change get released?": () => "Someone proposes it. The person who looks after that part reviews it. Once approved, it waits for the next [release](/releases), and an Owner releases it. The [record](/record) keeps every step.",
  "Who looks after Button?": () => "Ana Lima. A proposal that touches [Button](/components/button) goes to Ana for review. See [Ana Lima](/team/people/ana-lima).",
};

// ---------- Canvas ----------
export const CANVAS_HINT = "Pick a part on the left and change it on the right. It stays your draft until you propose it.";
