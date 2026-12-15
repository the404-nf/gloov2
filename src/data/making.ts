// Making something new: a component, a variant, a token. Handoff 9. Demo content.
import type { IconName } from "../components/Icon.tsx";

export type Start = "similar" | "figma" | "sentence";
export const starts: { id: Start; icon: IconName; title: string; line: string }[] = [
  { id: "similar", icon: "grid", title: "A similar component", line: "Copy one from Roda and change it" },
  { id: "figma", icon: "figma", title: "A Figma frame", line: "Paste a link and Gloo reads it" },
  { id: "sentence", icon: "spark", title: "A sentence to Gloo", line: "Say what you need and Gloo drafts it" },
];
export const closeExisting: [string, string, string][] = [
  ["Input", "Has a date type, which opens the phone's own picker", "/components/input"],
  ["Select", "Picks one from a list", "/components"],
];

/** The first draft of a new component, "Date picker", and what it still needs before it can be proposed. */
export const datePicker = {
  parts: [["Field", "Input"], ["Calendar", "new"], ["Day", "new"], ["Actions", "Button"]] as [string, string][],
  gloo: "I started from Input and added a calendar. I assumed one month at a time, and a week that starts on Monday. Tell me what to change.",
  contract: [
    ["Name and purpose", "Date picker. Picks one day.", true],
    ["Anatomy", "4 parts, 2 of them new", true],
    ["Tokens", "All from Roda. No new token.", true],
    ["States", "4 of 6. Disabled and error are missing.", false],
    ["Keyboard", "Not described yet", false],
    ["Channels", "Web only. Say what iOS and Android do.", false],
  ] as [string, string, boolean][],
};
/** A new component can be proposed only when every line of its contract is done. */
export const canPropose = (contract: [string, string, boolean][]) => contract.every(([, , ok]) => ok);

/** The reds of Roda (Erro), as they are. A new value is placed among them by lightness. */
export const ramp: [string, string][] = [["erro.300", "#EE8A8A"], ["erro.400", "#E25555"], ["erro.500", "#D12B2B"], ["erro.600", "#B01F1F"], ["erro.700", "#8E1A1A"]];
export const suggested = ["#D92D20", "#B82424", "#D12B2B"];
export const roleThemes: [string, string][] = [["Ginga", "erro.600"], ["Ginga Joga", "erro.500"], ["Ginga Rua", "erro.600"]];

const lum = (h: string) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
/** How far apart two colors are in lightness, as a contrast ratio. Under 1.14 they read as the same step. */
const apart = (a: string, b: string) => { const x = lum(a) + 0.05, y = lum(b) + 0.05; return Math.max(x, y) / Math.min(x, y); };

/** What Gloo checks on a new value: near duplicate, place on the scale, contrast on white, and a name. */
export function checkValue(hex: string): { name: string; order: number; duplicate: boolean; near: string; scale: string; contrast: string } {
  const h = hex.toUpperCase();
  const same = ramp.find(([, v]) => v === h);
  const ratio = 1.05 / (lum(h) + 0.05);
  const contrast = `${ratio.toFixed(1)} to 1 on white. ${ratio >= 4.5 ? "Passes for text." : ratio >= 3 ? "Passes for large text only." : "Too light for text."}`;
  if (same) return { name: same[0], order: 0, duplicate: true, near: `${same[0]} already has this value. Use it.`, scale: "Nothing to add", contrast };
  const L = lum(h);
  let i = ramp.findIndex(([, v]) => lum(v) < L); if (i < 0) i = ramp.length;
  const lo = ramp[i - 1], hi = ramp[i];
  const step = (n?: string) => (n ? Number(n.split(".")[1]) : undefined);
  const a = step(lo?.[0]) ?? 0, b = step(hi?.[0]) ?? a + 200;
  const closest = ramp.reduce((m, r) => (apart(r[1], h) < apart(m[1], h) ? r : m));
  const close = apart(closest[1], h) < 1.14;
  const near = close ? `None, but it is close to ${closest[0]}. Check that you need both.` : `None. The closest is ${closest[0]}, clearly ${lum(closest[1]) > L ? "lighter" : "darker"}.`;
  // A value between two steps takes the middle number; close to one side, it leans to it.
  const mid = Math.round((a + b) / 2 / 10) * 10;
  const lean = close && closest[0] === lo?.[0] ? Math.round((a + mid) / 2 / 10) * 10 : mid;
  return { name: `erro.${lean}`, order: i * 2 - 1, duplicate: false, near, scale: lo && hi ? `Fits between ${lo[0]} and ${hi[0]}` : lo ? `Darker than ${lo[0]}, the end of the scale` : `Lighter than ${hi![0]}, the start of the scale`, contrast };
}
