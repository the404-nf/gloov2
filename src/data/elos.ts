// Seed for the prototype: Ginga's Roda design infrastructure, seen by Leandro (DesignOps).
import type { Person } from "../components/Avatar.tsx";
import type { Tone } from "../components/Badge.tsx";
import type { IconName } from "../components/Icon.tsx";

export const people: Record<string, Person> = {
  leandro: { name: "Leandro", color: "var(--color-gray-650)" },
  ana: { name: "Ana", color: "var(--color-pink-700)" },
  marco: { name: "Marco", color: "var(--color-blue-600)" },
  lint: { name: "Lint agent", color: "", agent: true },
  marta: { name: "Marta", color: "var(--color-green-700)" },
  rafa: { name: "Rafa", color: "var(--color-blue-700)" },
};

export const org = { name: "Ginga", needsYou: 3 };
/** The design infrastructures of Ginga. Backstage is invented demo content and has no pages. */
export const dis = [
  { id: "roda", name: "Roda", line: "For Ginga's stores. 3 themes.", role: "Owner", color: "var(--color-limao-500)", route: "/overview" },
  { id: "backstage", name: "Backstage", line: "For Ginga's staff tools. 1 theme.", role: "Reader", color: "var(--color-blue-600)" },
];

export type ThemeId = "default" | "joga" | "rua";
export const themes: { id: ThemeId; name: string; swatch: string }[] = [
  { id: "default", name: "Ginga", swatch: "var(--color-limao-500)" },
  { id: "joga", name: "Ginga Joga", swatch: "var(--color-brasa-500)" },
  { id: "rua", name: "Ginga Rua", swatch: "var(--color-jeans-700)" },
];

export type NavItem =
  | { kind: "group"; label: string }
  | { kind: "link"; label: string; icon: IconName; route: string; count?: number; needsYou?: number; meter?: number; expand?: boolean; tree?: boolean }
  | { kind: "sub"; label: string; route: string };

export const nav: NavItem[] = [
  { kind: "link", label: "Overview", icon: "home", route: "/overview" },
  { kind: "link", label: "Proposals", icon: "inbox", route: "/proposals", needsYou: 2 },
  { kind: "link", label: "Health", icon: "pulse", route: "/health", meter: 92 },
  { kind: "group", label: "Design system" },
  { kind: "link", label: "Principles", icon: "star", route: "/principles", tree: true, count: 9 },
  { kind: "sub", label: "One primary action", route: "/principles/one-primary" },
  { kind: "sub", label: "All 9", route: "/principles" },
  { kind: "link", label: "Foundations", icon: "layers", route: "/foundations", tree: true, count: 6 },
  { kind: "sub", label: "Color", route: "/foundations/color" },
  { kind: "sub", label: "All 6", route: "/foundations" },
  { kind: "link", label: "Components", icon: "grid", route: "/components", expand: true },
  { kind: "sub", label: "Button", route: "/components/button" },
  { kind: "sub", label: "Product card", route: "/components/product-card" },
  { kind: "sub", label: "Input", route: "/components/input" },
  { kind: "sub", label: "Menu", route: "/components/menu" },
  { kind: "sub", label: "All 43", route: "/components" },
  { kind: "link", label: "Patterns", icon: "folder", route: "/patterns", tree: true },
  { kind: "sub", label: "Buy box", route: "/patterns/buy-box" },
  { kind: "sub", label: "Address form", route: "/patterns/address-form" },
  { kind: "sub", label: "All 15", route: "/patterns" },
  { kind: "link", label: "Journeys", icon: "route", route: "/journeys" },
  { kind: "group", label: "Assets" },
  { kind: "link", label: "Brand", icon: "brand", route: "/brand", tree: true },
  { kind: "sub", label: "Logo", route: "/brand/logo" },
  { kind: "sub", label: "Brand architecture", route: "/brand/architecture" },
  { kind: "sub", label: "Tone of voice", route: "/brand/voice" },
  { kind: "link", label: "AI assets", icon: "spark", route: "/ai-assets", tree: true },
  { kind: "sub", label: "Review a screen", route: "/ai-assets/skills/review-a-screen" },
  { kind: "sub", label: "Customer research 2026", route: "/ai-assets/knowledge/customer-research-2026" },
  { kind: "sub", label: "All 11", route: "/ai-assets" },
  { kind: "link", label: "Business context", icon: "briefcase", route: "/business" },
  { kind: "group", label: "Governance" },
  { kind: "link", label: "Decisions", icon: "doc", route: "/decisions" },
  { kind: "link", label: "Themes and variations", icon: "half", route: "/themes", count: 3 },
  { kind: "link", label: "Releases", icon: "tag", route: "/releases" },
  { kind: "link", label: "Integrations", icon: "plug", route: "/integrations" },
  { kind: "link", label: "Team", icon: "people", route: "/team" },
  { kind: "link", label: "Record", icon: "clock", route: "/record" },
];

export const button = {
  name: "Button", type: "Component", status: "Stable",
  purpose: "Triggers an action in place. One primary per view.",
  facts: [["Version", "2.3.0"], ["Released", "18 Nov"], ["Owner", "DesignOps"], ["Used in", "14 places"]] as [string, string][],
  health: 96,
  rules: [
    { level: "must" as const, rule: "One primary button per view.", why: "It marks the action the person came to do.", id: "btn.one-primary" },
    { level: "must" as const, rule: "Icon-only buttons carry an accessible name.", why: "Screen readers announce nothing otherwise.", id: "btn.icon-name" },
    { level: "must" as const, rule: "Never hide the focus ring.", why: "People on a keyboard lose their place without it.", id: "btn.focus-ring" },
    { level: "should" as const, rule: "Start the label with a verb.", why: "People scan buttons, not sentences.", id: "btn.verb-label" },
    { level: "may" as const, rule: "Use ghost inside dense toolbars.", why: "It keeps the toolbar quiet next to the canvas.", id: "btn.ghost-toolbar" },
  ],
  details: [["Version", "2.3.0"], ["Next", "2.4.0 minor"], ["Owner", "DesignOps"], ["Reviewer", "Ana"], ["Must rules", "3"]] as [string, string][],
  uses: { title: "Button uses", groups: [["Tokens", ["action.primary.bg", "action.primary.fg", "action.secondary.bg", "radius.md", "space.3", "space.1.5", "control.md", "type.label", "focus.ring"]], ["Components", ["icon", "spinner"]]] as [string, string[]][] },
  usedBy: { title: "Used by Button", groups: [["Components", ["dialog", "toolbar", "empty-state", "card", "form", "notice", "menu", "pagination", "table-actions", "toast"]], ["Patterns", ["buy-box", "bag", "address-form", "payment"]]] as [string, string[]][] },
  sync: [["Figma", "success", "In sync"], ["React", "success", "In sync"], ["SwiftUI", "warning", "1 behind"], ["Slack, chat", "success", "In sync"]] as [string, Tone, string][],
  variants: [["primary", "Primary", "Base. The one action per view."], ["secondary", "Secondary", "Inherits base. Default variant."], ["ghost", "Ghost", "Inherits base. Sizes xs to sm only."]] as const,
  props: [["variant", "primary | secondary | ghost", "secondary", "btn.one-primary"], ["size", "xs | sm | md | lg", "md", ""], ["label", "string", "required", "btn.verb-label"], ["icon", "icon.*", "none", "btn.icon-name"], ["loading", "boolean", "false", ""], ["disabled", "boolean", "false", ""]],
  channels: [["Web", "React, Button.tsx", "Product web apps", "success", "In sync"], ["iOS", "SwiftUI, GlooButton.swift", "Mobile app", "warning", "1 behind"], ["Slack", "Block Kit button element", "Gloo bot, release flows", "success", "In sync"], ["AI chat", "Text fallback", "Claude, any chat agent", "success", "In sync"]] as [string, string, string, Tone, string][],
  history: [["18 Nov", "Released 2.3.0. Focus ring moves to Info blue.", "neutral", "Release"], ["14 Nov", "Icon-only buttons need a name. Approved by Ana.", "success", "Proposal"], ["12 Nov", "One primary rule skipped on Settings, with a reason.", "warning", "Override"], ["2 Nov", "Corner radius 6 to 8, from Figma.", "info", "Sync"]] as [string, string, Tone, string][],
};
