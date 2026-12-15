import { useState, type ReactNode } from "react";
import { useAgentView } from "../lib/agentView.ts";
import { fromHistory, useVersionView } from "../lib/versions.ts";
import { VersionRows } from "../components/Versions.tsx";
import { Button } from "../components/Button.tsx";
import { DdLabel, Flag, Fold, Folds, Row, Rows, RuleLine, Rules, Section } from "../components/Calm.tsx";
import { Icon } from "../components/Icon.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { useToast } from "../components/Toast.tsx";
import type { ChannelCode, Channel } from "../data/decisions.ts";
import { themes, type ThemeId } from "../data/elos.ts";
import { rodaRel, type RodaComp } from "../data/roda.ts";
import { go } from "../lib/router.ts";
import { ObjectPage } from "../pages/ObjectPage.tsx";
import {
  Accordion, Badge, Breadcrumb, CartItem, Checkbox, Chip, DialogBox, Gallery, Input, MenuList, Notice, OrderSummary, Price,
  ProductCard, QtyStepper, Radio, Rating, SearchField, Select, SizePicker, Steps, Swatches, Toast, type Product, type SizeState, type Swatch,
} from "../roda/parts.tsx";
import { CodeTab, RelationsTab } from "./ObjectTabs.tsx";
import "../pages/component-page.css";
import "./roda-pages.css";
import { En } from "../i18n/En.tsx";

// Demo products and options, shared by the previews (Part 4 patterns use the same ones).
export const PRODUCTS: Product[] = [
  { name: "Roda Low", price: 599, parts: 10, badge: "New", rating: [4.6, 128], tone: 0, line: "Sneaker, leather" },
  { name: "Volta 3", price: 749, old: 899, parts: 10, badge: "Sale", rating: [4.4, 86], tone: 1, line: "Running shoe" },
  { name: "Calçada canvas", price: 429, parts: 6, rating: [4.8, 41], tone: 2, line: "Sneaker, canvas" },
];
export const SIZES: [string, SizeState][] = [["38", "in"], ["39", "in"], ["40", "in"], ["41", "last"], ["42", "out"], ["43", "in"]];
export const COLORS: Swatch[] = [{ name: "Areia", color: "var(--color-areia-200)" }, { name: "Carvão", color: "var(--color-carvao-900)" }, { name: "Limão", color: "var(--color-limao-500)" }, { name: "Jeans", color: "var(--color-jeans-500)" }];
const B = (p: Parameters<typeof Button>[0]) => <Button tabIndex={-1} {...p} />;

/** The live preview of each component, made with the real Roda component, so it follows the theme. */
function preview(slug: string, channel: "web" | "chat"): ReactNode {
  switch (slug) {
    case "input": return <div className="rc-col"><Input label="Postcode" value="01310-100" help="8 numbers, like 01310-100" /><Input label="Email" value="ana@" error="Add what comes after @, like ana@ginga.example" /></div>;
    case "checkbox": return <div className="rc-col"><Checkbox on>Save this address for next time</Checkbox><Checkbox>Send me the Ginga newsletter</Checkbox></div>;
    case "radio": return <Radio name="del" value="Standard" options={[["Standard", "Free, arrives Thu 12 Dec"], ["Express", "R$ 29,90, arrives tomorrow"], ["Pick up in store", "Free, ready in 2 hours"]]} />;
    case "select": return <div className="rc-col"><Select label="State" value="São Paulo" options={["Rio de Janeiro", "São Paulo", "Minas Gerais", "Bahia"]} /></div>;
    case "dialog": return <DialogBox title="Pay R$ 1.198?" actions={<>{B({ variant: "secondary", children: "Not now" })}{B({ variant: "primary", children: "Pay R$ 1.198" })}</>}>Your card ending 4421 is charged in 10 parts of R$ 119,80, no interest.</DialogBox>;
    case "menu": return <div className="rc-col rc-tight">{B({ variant: "secondary", size: "sm", children: "Edit address", trailingIcon: <Icon name="down" size={14} /> })}<MenuList items={[["Edit"], ["Make default"], ["Delete", "danger"]]} /></div>;
    case "search-field": return <div className="rc-col"><SearchField /></div>;
    case "chip": return <div className="rc-row"><ChipDemo /></div>;
    case "breadcrumb": return <Breadcrumb items={["Ginga", "Men", "Sneakers"]} />;
    case "accordion": return <div className="rc-col rc-wide"><Accordion items={[["Materials", "Leather upper, rubber sole, cotton lining."], ["Care", "Wipe with a damp cloth. Don't put it in the washing machine."], ["Delivery and returns", "Free delivery from R$ 299. Returns are free for 30 days."]]} /></div>;
    case "steps": return <div className="rc-col rc-wide"><Steps steps={["Bag", "Address", "Payment"]} at={1} /></div>;
    case "notice": return <div className="rc-col rc-wide"><Notice title="Add R$ 50 more for free delivery." /><Notice tone="success" title="Your address is saved." /><Notice tone="warning" title="Only 1 left in size 41." /><Notice tone="danger" title="Your card was declined.">Try another card or pay with Pix.</Notice></div>;
    case "product-card": return <div className="rc-grid">{PRODUCTS.map((p) => <ProductCard key={p.name} p={p} />)}</div>;
    case "price": return <div className="rc-row rc-gap"><Price value={599} /><Price value={749} old={899} /><Price value={599} parts={10} /></div>;
    case "badge": return <div className="rc-row"><Badge>New</Badge><Badge tone="sale">Sale</Badge><Badge tone="neutral">Last ones</Badge></div>;
    case "rating": return <Rating value={4.6} count={128} channel={channel} />;
    case "size-picker": return <div className="rc-col"><SizePicker sizes={SIZES} value="40" /></div>;
    case "color-swatches": return <Swatches colors={COLORS} />;
    case "quantity-stepper": return <QtyStepper value={1} max={5} />;
    case "image-gallery": return <div className="rc-col rc-wide"><Gallery /></div>;
    case "cart-item": return <div className="rc-col rc-wide"><CartItem p={PRODUCTS[0]} size="40" color="Areia" /></div>;
    case "order-summary": return <div className="rc-col"><OrderSummary lines={[["Subtotal, 2 items", "R$ 1.198"], ["Delivery", "Free", true]]} total={1198} parts={10} /></div>;
    case "toast": return <Toast action="Undo">Roda Low added to your bag</Toast>;
    default: return null;
  }
}

function ChipDemo() {
  const [on, setOn] = useState<string[]>(["Running"]);
  return <>{["Running", "Football", "Street", "On sale"].map((c) => <Chip key={c} on={on.includes(c)} onClick={() => setOn(on.includes(c) ? on.filter((x) => x !== c) : [...on, c])}>{c}</Chip>)}</>;
}

/** Do and don't, drawn with the real components where the difference is visual; otherwise the words themselves. */
const EX: Record<string, [ReactNode, ReactNode]> = {
  badge: [<Badge>New</Badge>, <span className="rc-limao-text">New</span>],
  "color-swatches": [<Swatches colors={COLORS.slice(0, 3)} />, <span className="rc-dots">{COLORS.slice(0, 3).map((c) => <i key={c.name} style={{ background: c.color }} />)}</span>],
  price: [<Price value={599} parts={10} />, <span className="rc-say">$599.00</span>],
  steps: [<Steps steps={["Bag", "Address", "Payment"]} at={1} />, <Steps steps={["1", "2", "3"]} at={1} />],
  rating: [<Rating value={4.6} count={128} />, <span className="rc-stars-only"><Rating value={5} count={2} /></span>],
  chip: [<Chip on>Running</Chip>, <span className="rc-chip-dark">Running</span>],
  dialog: [<div className="rc-row">{B({ variant: "secondary", size: "sm", children: "Not now" })}{B({ variant: "primary", size: "sm", children: "Pay R$ 1.198" })}</div>, <div className="rc-row">{B({ variant: "secondary", size: "sm", children: "Cancel" })}{B({ variant: "primary", size: "sm", children: "OK" })}</div>],
  "size-picker": [<SizePicker sizes={SIZES.slice(1, 5)} value="40" />, <SizePicker sizes={SIZES.slice(1, 4).map(([s]) => [s, "in"] as [string, SizeState])} value="40" />],
  "quantity-stepper": [<QtyStepper value={1} />, <span className="rc-say">− 0 +</span>],
  "search-field": [<SearchField />, <SearchField placeholder="Search…" />],
};

function DdPair({ c, theme }: { c: RodaComp; theme: ThemeId }) {
  const ex = EX[c.slug];
  const frame = (k: "do" | "dont", i: 0 | 1) => <div className="ex ddf rc-ex" data-dd={k} data-mode="light" data-ds-theme={theme}>{ex ? ex[i] : <span className="rc-say">{c.dd[i]}</span>}</div>;
  return (
    <div className="dd">
      <figure>{frame("do", 0)}<figcaption><DdLabel k="do" />{c.dd[0]}</figcaption></figure>
      <figure>{frame("dont", 1)}<figcaption><DdLabel k="dont" />{c.dd[1]}</figcaption></figure>
    </div>
  );
}

const pascal = (s: string) => s.replace(/(^|[\s-])(\w)/g, (_, __, x: string) => x.toUpperCase()).replace(/\s|-/g, "");
function codeFor(c: RodaComp): Record<Channel, ChannelCode> {
  const n = pascal(c.name);
  const props = c.props.map(([p, v]) => `  ${p}?: ${v.includes(",") && !v.includes(" ") ? v.split(",").map((x) => `'${x.trim()}'`).join(" | ") : "unknown"}   // ${v}`).join("\n");
  return {
    web: { use: `import { ${n} } from '@ginga/roda-web'\n\n<${n} ${c.props[0][0]}={…} />`, synced: "Synced from GitHub 2 hours ago", files: [
      { name: `${n}.tsx`, path: `packages/roda-web/src/${n}/${n}.tsx`, code: `// ${c.purpose}\n// Contract: gloo.example/ginga/roda/components/${c.slug}\ntype Props = {\n${props}\n}\n\nexport function ${n}(props: Props) {\n  // Every value from Roda tokens. Must: ${c.must[0]}.\n}` },
    ] },
    ios: c.channels.includes("iOS") ? { use: `${n}(${c.props[0][0]}: …)`, synced: "Synced from GitHub yesterday", files: [{ name: `${n}.swift`, path: `RodaUI/Sources/${n}.swift`, code: `// ${c.purpose}\nstruct ${n}: View {\n  // Generated from the contract, version ${c.version}\n}` }] } : null,
    android: c.channels.includes("Android") ? { use: `${n}(${c.props[0][0]} = …)`, synced: "Synced from GitHub yesterday", files: [{ name: `${n}.kt`, path: `roda-android/src/${n}.kt`, code: `// ${c.purpose}\n@Composable\nfun ${n}() {\n  // Generated from the contract, version ${c.version}\n}` }] } : null,
    slack: null, agents: c.channels.includes("Agents") ? { use: `gloo_get("${c.slug}")`, synced: "Served by MCP", section: "What an agent receives", files: [{ name: `${c.slug}.yaml`, path: `mcp.gloo.example/ginga/roda/components/${c.slug}`, code: agentText(c, "default") }] } : null,
  };
}

function agentText(c: RodaComp, theme: ThemeId) {
  const rel = rodaRel(c.slug);
  return `# served by MCP: gloo_get("${c.slug}", theme="${theme}")
id: component.${c.slug}
type: component
version: ${c.version}
purpose: ${c.purpose}
use_when: ${c.useWhen}
avoid_when: ${c.avoid}

must:
  - rule: ${c.must[0]}
    why: ${c.must[1]}
${c.should ? `should:\n  - rule: ${c.should[0]}\n    why: ${c.should[1]}\n` : ""}
props:
${c.props.map(([p, v, d]) => `  ${p}: ${v}   # default ${d}`).join("\n")}

states: ${c.states.map(([s]) => s.toLowerCase()).join(", ")}
${c.extra ? `${c.extra.title.toLowerCase().replace(/\s+/g, "_")}:\n${c.extra.rows.map(([a, b]) => `  - ${a}: ${b}`).join("\n")}\n` : ""}
made_of: [${(c.madeOf ?? []).join(", ")}]
tokens: [${c.tokens.join(", ")}]
used_by: [${rel.usedBy.flatMap((g) => g.nodes.map((n) => n.name)).join(", ")}]
channels: ${c.channels}`;
}

type Tab = "use" | "guidelines" | "specs" | "code" | "rel" | "activity";
/** The page of one Roda component other than Button: a live preview in the three themes, short guidelines,
 *  its contract, code, real relationships and activity. Button keeps its own deeper page. */
export function RodaComponentPage({ c, theme, setTheme }: { c: RodaComp; theme: ThemeId; setTheme: (t: ThemeId) => void }) {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("use");
  const [agentView, setAgentView] = useAgentView();
  const [mode, setMode] = useState<"light" | "dark">("light");
  const [channel, setChannel] = useState<"web" | "chat">("web");
  const rel = rodaRel(c.slug);
  const versions = fromHistory(c.version, c.history);
  const [, setVV] = useVersionView();
  const usedByCount = rel.usedBy.reduce((n, g) => n + g.nodes.length, 0);
  const unused = c.places === 0;
  const meta = <>Stable, version {c.version}, <button type="button" className="clink" onClick={() => { setTab("rel"); }}>{unused ? "used nowhere" : `used in ${c.places} places`}</button></>;

  let body;
  if (agentView && tab === "use") {
    const text = agentText(c, theme);
    body = (
      <div className="csec">
        <div className="proj-head"><span className="cmuted csmall">Exactly what an agent receives for this page. Same source as what you read.</span>
          <Button variant="quiet" size="sm" onClick={() => { navigator.clipboard?.writeText(text); toast("Copied"); }}>Copy</Button></div>
        <pre className="cpre">{text}</pre>
      </div>
    );
  } else if (tab === "use") {
    body = (
      <div className="tabp">
        <div className="stage-wrap">
          <div className="cv rc-cv" data-mode={mode} data-ds-theme={theme} data-slug={c.slug}>{preview(c.slug, channel)}</div>
          <div className="under">
            <div className="under-l"><Segmented label="Theme" value={theme} options={themes.map((t) => ({ value: t.id, label: t.name }))} onChange={setTheme} /></div>
            <div className="under-r">
              {c.slug === "rating" && <Segmented label="Channel" value={channel} options={[{ value: "web", label: "Web" }, { value: "chat", label: "AI chat" }]} onChange={setChannel} />}
              <Button variant="quiet" size="sm" aria-pressed={mode === "dark"} aria-label="Dark" leadingIcon={<Icon name="moon" />} onClick={() => setMode(mode === "dark" ? "light" : "dark")} />
            </div>
          </div>
        </div>
        {c.extra?.title === "Keyboard" && <p className="cmuted csmall rc-try"><Icon name="term" size={14} />Try it with the keyboard: Tab into it, then the arrow keys.</p>}
        <Section title="Always"><Rules><RuleLine rule={c.must[0]} why={c.must[1]} /></Rules></Section>
        <button type="button" className="clink-q" onClick={() => setTab("guidelines")}>All guidelines, with examples</button>
      </div>
    );
  } else if (tab === "guidelines") {
    body = (
      <div className="tabp">
        <div className="two">
          <Section title="Use it when"><p className="cmuted">{c.useWhen}</p></Section>
          <Section title="Use something else when"><p className="cmuted">{c.avoid}</p></Section>
        </div>
        <Section title="Always"><Rules><RuleLine rule={c.must[0]} why={c.must[1]}><DdPair c={c} theme={theme} /></RuleLine></Rules></Section>
        {c.should && <Section title="Recommended"><Rules><RuleLine rule={c.should[0]} why={c.should[1]} /></Rules></Section>}
        {c.extra && <Section title={c.extra.title}><Rows>{c.extra.rows.map(([a, b]) => <Row key={a} label={a} mid={b} />)}</Rows></Section>}
        <Folds><Fold summary="Who wrote these guidelines"><p>Ana wrote them for Roda in December. The Docs agent checks them after every release and proposes what is missing.</p></Fold></Folds>
      </div>
    );
  } else if (tab === "specs") {
    body = (
      <div className="tabp">
        <Section title="Props"><Rows>{c.props.map(([p, v, d]) => <Row key={p} label={<span className="cmono" translate="no">{p}</span>} mid={v} status={d} />)}</Rows></Section>
        <Section title="States"><Rows>{c.states.map(([s, w]) => <Row key={s} label={<En>{s}</En>} mid={w} />)}</Rows></Section>
        <Section title="Channels"><Rows><Row label="Has a version for" mid={c.channels} /></Rows></Section>
      </div>
    );
  } else if (tab === "code") {
    body = <CodeTab name={c.name} code={codeFor(c)} />;
  } else if (tab === "rel") {
    const uses = rel.uses.reduce((n, g) => n + g.nodes.length, 0);
    body = <RelationsTab name={c.name} rel={rel} about={c.name}
      center={<div className="rc-center" data-mode="light" data-ds-theme={theme}><b className="rd-title">{c.name}</b></div>}
      numbers={[[uses, `things ${c.name} uses`], [usedByCount, usedByCount === 1 ? "pattern or component that uses it" : "patterns and components that use it"], [rel.principles.length + rel.decisions.length, "rules and decisions behind it"]]}
      card={(n, u) => u ? [["Kind", n.kind === "pat" ? "Pattern" : "Component"], ["Channels", n.more]] : [["Kind", n.kind === "tok" ? "Token" : "Component"], ["Path", n.line]]} />;
  } else {
    body = (
      <div className="tabp">
        {unused && <Section title="Not used"><Rows><Row label="Health" mid="No pattern, product or component has used it for 90 days" status="Look" tone="warn" onClick={() => go("/health")} /></Rows></Section>}
        <Section title="In progress" note="Nothing is waiting on you."><p className="cmuted">No open proposals.</p></Section>
        <Section title="History" id="versions"><VersionRows set={versions} onView={setVV} /></Section>
      </div>
    );
  }

  return (
    <ObjectPage versions={versions} ownHistory back={["Components", "/components"]} title={c.name} purpose={c.purpose} meta={meta}
      flag={unused && !agentView ? <Flag>Not used anywhere for 90 days. Health suggests deprecating it. <button type="button" className="clink" onClick={() => go("/health")}>See in Health</button></Flag> : undefined}
      agentView={agentView} setAgentView={setAgentView} onPropose={() => toast(`Canvas opens for Button and new components in this prototype. ${c.name} is changed by proposal from Ask Gloo.`)}
      tabs={[{ value: "use", label: "Use" }, { value: "guidelines", label: "Guidelines" }, { value: "specs", label: "Specs" }, { value: "code", label: "Code" }, { value: "rel", label: "Relationships" }, { value: "activity", label: "Activity", dot: unused }]}
      tab={tab} setTab={setTab}>
      {body}
    </ObjectPage>
  );
}
