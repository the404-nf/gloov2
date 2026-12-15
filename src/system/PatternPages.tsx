import { useState, type ReactNode } from "react";
import { useAgentView } from "../lib/agentView.ts";
import { Button } from "../components/Button.tsx";
import { DotNote, Group, Groups, Page, PageHead, Row, Rows, Section } from "../components/Calm.tsx";
import { Icon } from "../components/Icon.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { useToast } from "../components/Toast.tsx";
import { findPatterns, patternCode, patternCount, patternGroups, patternRel, patternYaml, type Part, type PatternDef } from "../data/patterns.ts";
import { reais, rodaRoute } from "../data/roda.ts";
import { themes, type ThemeId } from "../data/elos.ts";
import { Accordion, Breadcrumb, CartItem, Checkbox, Chip, DialogBox, Gallery, Input, Notice, OrderSummary, Price, ProductCard, QtyStepper, Radio, Rating, SearchField, Select, SizePicker, Steps, Swatches } from "../roda/parts.tsx";
import { COLORS, PRODUCTS, SIZES } from "./RodaComponentPage.tsx";
import { go } from "../lib/router.ts";
import { ObjectPage } from "../pages/ObjectPage.tsx";
import { RelationsTab } from "./ObjectTabs.tsx";
import "./journeys.css";
import "./patterns.css";

/** A small drawing of a pattern, from its parts. */
const Mini = ({ draw }: { draw: Part[] }) => <span className="pmini" aria-hidden>{draw.map((p, i) => <i key={i} className={"pm-" + p} />)}</span>;

/** Patterns: how do we solve this problem here? Components arranged to solve one problem. */
export function PatternsPage() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const groups = findPatterns(q);
  const propose = () => toast("Proposing a pattern is not designed yet");
  return (
    <Page>
      <PageHead title="Patterns" meta={`Components arranged to solve one problem. ${patternCount} in Roda.`} actions={<Button variant="primary" onClick={propose}>Propose a pattern</Button>} />
      <label className="cfind jfind"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patterns" aria-label="Search patterns" autoComplete="off" /></label>
      {groups.length ? (
        <Groups key={q.trim() ? "q" : "all"}>
          {groups.map((g) => (
            <Group key={g.title} title={g.title} count={g.items.length}>
              <div className="gbody jlist">{g.items.map((p) => (
                <button key={p.id} type="button" className="jlrow" onClick={() => (p.route ? go(p.route) : toast(`${p.name} has a name and one line in this prototype`))}>
                  <Mini draw={p.draw} />
                  <span className="prin-t"><b>{p.name}</b><small>{p.line}</small></span>
                  <span className="crow-s">{p.note && <DotNote text={p.note[0]} tone={p.note[1]} />}</span>
                </button>
              ))}</div>
            </Group>
          ))}
        </Groups>
      ) : (
        <div className="cempty">
          <p><b>No pattern matches.</b> <span className="cmuted">It may not exist yet.</span></p>
          <div className="cempty-a"><Button size="sm" onClick={propose}>Propose a pattern</Button></div>
        </div>
      )}
    </Page>
  );
}


/** One numbered part of a drawing. The number is Gloo's; the part is Roda's. */
const P = ({ n, half, children }: { n: number; half?: boolean; children: ReactNode }) => <div className="pdp" data-half={half || undefined}><span className="pnum">{n}</span>{children}</div>;
const Bt = (label: string) => <Button variant="primary" tabIndex={-1} className="pbtn">{label}</Button>;
const STEPS = ["Bag", "Address", "Payment"];
const LINES = (total: number): [string, string, boolean?][] => [["Subtotal", reais(total)], ["Delivery", "Free", true]];

/** The drawing of each pattern, made of the real Roda components, in the state picked under it. */
function drawing(id: string, st: string): ReactNode {
  switch (id) {
    case "product-list": return <>
      <P n={1}><Breadcrumb items={["Ginga", "Men", "Sneakers"]} /></P>
      <P n={2}><div className="pw"><SearchField value={st === "all" ? "" : "sneakers"} key={st} /></div></P>
      <P n={3}><div className="prow"><Chip on={st !== "all"}>Running</Chip><Chip on={st === "none"}>Size 46</Chip><Chip>On sale</Chip></div></P>
      <P n={4}><div className="pw"><Select label="Sort by" options={["Most relevant", "Lowest price", "Newest"]} /></div></P>
      <P n={5}>{st === "none"
        ? <div className="pnone"><b>No running sneakers in size 46.</b><span>Remove “Size 46” to see 12 products.</span><Chip>Remove Size 46</Chip></div>
        : <div className="pgrid">{(st === "all" ? PRODUCTS.slice(0, 2) : PRODUCTS.slice(1, 3)).map((p) => <ProductCard key={p.name} p={p} />)}</div>}</P>
    </>;
    case "buy-box": return <>
      <P n={1}><div className="pw"><Gallery /></div></P>
      <P n={2}><Rating value={4.6} count={128} /></P>
      <P n={3}><Price value={599} parts={10} size="lg" /></P>
      <P n={4}><Swatches colors={COLORS} /></P>
      <P n={5}><SizePicker sizes={SIZES} value={st === "choose" ? undefined : st === "last" ? "41" : "40"} key={st} /></P>
      <P n={6}><QtyStepper value={1} max={st === "last" ? 1 : 5} key={st} /></P>
      <P n={7}>{Bt("Add to bag")}</P>
      <P n={8}><div className="pw"><Accordion open={-1} items={[["Materials", "Leather upper, rubber sole."], ["Size guide", "Roda Low fits true to size."], ["Delivery and returns", "Free from R$ 299. Free returns for 30 days."]]} /></div></P>
    </>;
    case "bag": return st === "empty" ? <>
      <P n={3}><div className="pw"><Notice title="Your bag is empty.">Your last search was running sneakers.</Notice></div></P>
      <P n={5}>{Bt("Find sneakers")}</P>
    </> : <>
      <P n={1}><div className="pw pcol"><CartItem p={PRODUCTS[0]} size={st === "last" ? "41" : "40"} color="Areia" key={st} />{st !== "last" && <CartItem p={PRODUCTS[2]} size="40" color="Jeans" />}</div></P>
      <P n={3}><div className="pw">{st === "last" ? <Notice tone="warning" title="Only 1 left in size 41.">It is not held until you pay.</Notice> : <Notice tone="success" title="Delivery is free on this order." />}</div></P>
      <P n={4}><div className="pw"><OrderSummary lines={LINES(st === "last" ? 599 : 1028)} total={st === "last" ? 599 : 1028} parts={10} /></div></P>
      <P n={5}>{Bt("Go to checkout")}</P>
    </>;
    case "address-form": {
      const f = (v: string) => (st === "empty" ? "" : v);
      return <>
        <P n={1}><div className="pw"><Steps steps={STEPS} at={1} /></div></P>
        <P n={2}><div className="pw"><Input key={st + "n"} label="Name" value={f("Ana Lima")} /></div></P>
        <P n={3} half><div className="pw"><Input key={st + "c"} label="CEP" value={st === "error" ? "01310-999" : f("01310-100")} error={st === "error" ? "This CEP does not exist. Check the 8 numbers." : undefined} /></div></P>
        <P n={4}><div className="pw"><Input key={st + "s"} label="Street and number" value={f("Avenida Paulista, 1000")} /></div></P>
        <P n={5}><div className="pw"><Select key={st + "u"} label="State" value={st === "empty" ? "Choose" : "São Paulo"} options={["Choose", "Rio de Janeiro", "São Paulo", "Minas Gerais"]} /></div></P>
        <P n={6}><Checkbox key={st} on={st !== "empty"}>Save for next time</Checkbox></P>
        <P n={7}>{Bt("Continue")}</P>
      </>;
    }
    case "payment": return <>
      <P n={1}><div className="pw"><Steps steps={STEPS} at={2} /></div></P>
      <P n={2}><Radio key={st} name="pay" value={st === "pix" ? "Pix" : "Card"} options={[["Pix", "Paid at once, with the code"], ["Card", "Up to 10 parts, no interest"], ["Boleto", "Paid within 3 days"]]} /></P>
      {st !== "pix" && <P n={3}><div className="pw"><Input key={st} label="Card number" value="4421 8812 0034 4421" error={st === "refused" ? "This card was declined. Try another card or pay with Pix." : undefined} /></div></P>}
      <P n={4}><div className="pw"><OrderSummary lines={LINES(1198)} total={1198} parts={st === "pix" ? undefined : 10} /></div></P>
      <P n={5}>{Bt("Pay R$ 1.198")}</P>
      {st === "confirm" && <P n={6}><DialogBox title="Pay R$ 1.198?" actions={<><Button tabIndex={-1}>Not now</Button><Button variant="primary" tabIndex={-1}>Pay R$ 1.198</Button></>}>10 parts of R$ 119,80 on the card ending 4421.</DialogBox></P>}
    </>;
    default: return null;
  }
}

type PTab = "use" | "specs" | "guide" | "code" | "rel" | "act";

/** One pattern with a page: drawn from the real Roda components in the current theme, then its parts, rules, specs and code. */
export function PatternPage({ p, theme, setTheme }: { p: PatternDef; theme: ThemeId; setTheme: (t: ThemeId) => void }) {
  const toast = useToast();
  const [tab, setTab] = useState<PTab>("use");
  const [agentView, setAgentView] = useAgentView();
  const [state, setState] = useState(p.states[p.id === "address-form" ? 1 : 0][0]);
  const [ch, setCh] = useState<"web" | "ios" | "android">("web");
  const chip = (name: string, k: string, route?: string) => <button key={name} type="button" className="onode" data-k={k} onClick={() => (route ? go(route) : toast(`${name} has a name and one line in this prototype`))}>{name}</button>;
  let body: ReactNode;
  if (agentView && tab === "use") body = <div className="csec"><p className="cmuted csmall">What an agent gets when it builds a screen that needs this pattern.</p><pre className="cpre">{patternYaml(p)}</pre></div>;
  else if (tab === "use") body = (
    <div className="tabp">
      <div className="puse">
        <div className="pstage">
          <div className="pdraw" data-id={p.id} data-ds-theme={theme} data-mode="light" role="group" aria-label={`${p.name}, ${p.states.find(([v]) => v === state)?.[1]}`}>{drawing(p.id, state)}</div>
          <Segmented label="State" value={state} onChange={setState} options={p.states.map(([value, label]) => ({ value, label }))} />
          <Segmented label="Theme" value={theme} onChange={setTheme} options={themes.map((t) => ({ value: t.id, label: t.name }))} />
        </div>
        <ol className="pparts">{p.parts.map((x) => (
          <li key={x.n}><span className="pnum">{x.n}</span><span className="prin-t"><button type="button" className="clink" onClick={() => go(rodaRoute(x.comp)!)}>{x.comp}</button><small>{x.for}</small></span></li>
        ))}</ol>
      </div>
      <p className="cmuted csmall">Gloo draws this from the components. When one of them changes, the drawing changes with it.</p>
      <Section title="The rules of this pattern">
        <Rows>{p.rules.map(([r, why, lvl]) => <Row key={r} label={r} mid={why} status={lvl} />)}</Rows>
      </Section>
      <Section title="When to use it"><Rows>{p.use.map(([l, m]) => <Row key={l} label={l} mid={m} />)}</Rows></Section>
    </div>
  );
  else if (tab === "specs") body = (
    <div className="tabp">
      <p className="cmuted">Only what the arrangement adds. The size of each part is on its component.</p>
      <Section title="Spacing"><Rows>{p.spacing.map(([l, px, tok]) => <Row key={l} label={l} mid={<span className="pspec"><b>{px}</b>{chip(tok.replace("space.", "Space "), "tok", "/foundations/spacing")}</span>} />)}</Rows></Section>
      <Section title="Width"><Rows>{p.width.map(([l, m]) => <Row key={l} label={l} mid={m} />)}</Rows></Section>
    </div>
  );
  else if (tab === "guide") body = <div className="tabp"><p className="cmuted">No guidelines are written for this pattern yet. They take the same shape as on a component.</p></div>;
  else if (tab === "code") body = (
    <div className="tabp">
      <p className="cmuted">How the components are put together, for each place it ships. The components keep their own code.</p>
      <div><Segmented label="Channel" value={ch} onChange={setCh} options={[{ value: "web", label: "Web" }, { value: "ios", label: "iOS" }, { value: "android", label: "Android" }]} /></div>
      <pre className="cpre">{patternCode(p, ch)}</pre>
    </div>
  );
  else if (tab === "rel") {
    const rel = patternRel(p);
    const n = (side: typeof rel.uses) => side.reduce((k, g) => k + g.nodes.length, 0);
    body = <RelationsTab name={p.name} rel={rel} about={p.name} maxH={760}
      center={<span className="phub" aria-hidden><Mini draw={patternGroups.flatMap((g) => g.items).find((x) => x.id === p.id)?.draw ?? []} /></span>}
      numbers={[[n(rel.uses), "components it is made of"], [n(rel.usedBy), "journeys and patterns that use it"], [rel.principles.length + rel.decisions.length, "rules and decisions behind it"]]}
      card={(x) => x.rows ?? []} />;
  }
  else body = <div className="tabp"><p className="cmuted">Nothing is in progress on this pattern.</p><Section title="History"><Rows>{p.history.map(([d, m]) => <Row key={d + m} label={d} mid={m} />)}</Rows></Section></div>;
  return (
    <ObjectPage back={["Patterns", "/patterns"]} title={p.name} purpose={p.purpose} meta={`A pattern, in ${p.group}. Looked after by ${p.team}.`}
      agentView={agentView} setAgentView={setAgentView} onPropose={() => toast("Changing a pattern is not designed yet")}
      tabs={[{ value: "use", label: "Use" }, { value: "specs", label: "Specs" }, { value: "guide", label: "Guidelines" }, { value: "code", label: "Code" }, { value: "rel", label: "Relationships" }, { value: "act", label: "Activity" }]}
      tab={tab} setTab={setTab}>{body}</ObjectPage>
  );
}
