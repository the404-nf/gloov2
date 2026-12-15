import { Icon } from "../components/Icon.tsx";
import { useAgentView } from "../lib/agentView.ts";
import { useState, type ReactNode } from "react";
import { Button } from "../components/Button.tsx";
import { DdLabel, Empty, Fold, Folds, Group, Groups, Item, Items, Page, PageHead, Row, Rows, RuleLine, Rules, Section } from "../components/Calm.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { useToast } from "../components/Toast.tsx";
import { collections, plainColor, primaryAction, primitiveFamilies, semantic, tints, type Collection } from "../data/system.ts";
import { themes, type ThemeId } from "../data/elos.ts";
import { go } from "../lib/router.ts";
import { useReleases } from "../review/useReleases.ts";
import { contrast, cssVar, hex, pointsTo, tokens, type Mode } from "../lib/tokens.ts";
import { ObjectPage } from "../pages/ObjectPage.tsx";
import { CodeTab, RelationsTab } from "./ObjectTabs.tsx";
import { tokenCode, tokenRel } from "./objectData.ts";
import { tokenChannels } from "../data/decisions.ts";
import { type FRow, type Foundation } from "../data/foundations.ts";
import "../pages/component-page.css";
import "./system.css";

const thumbs: Record<string, ReactNode> = {
  color: ["areia.900", "areia.200", "limao.500", "brasa.500", "jeans.700"].map((c) => <i key={c} className="th-dot" style={{ background: cssVar("color." + c) }} />),
  type: <><i className="th-aa">Aa</i><i className="th-aa2">Aa</i></>,
  space: [1, 2, 3, 4, 6].map((n) => <i key={n} className="th-sp" style={{ width: `var(--space-${n})` }} />),
  radius: ["sm", "md", "full"].map((r) => <i key={r} className="th-rad" style={{ borderRadius: `var(--radius-${r})` }} />),
  elev: [1, 2].map((e) => <i key={e} className="th-el" style={{ boxShadow: `var(--elevation-${e})` }} />),
  size: ["xs", "sm", "md"].map((s) => <i key={s} className="th-sz" data-s={s} />),
};

/** Foundations: what Roda is built from. Six collections, each with a small picture, one line and a count. */
export function FoundationsPage() {
  const toast = useToast();
  const open = (c: Collection) => (c.route ? go(c.route) : toast(`${c.name} is not designed yet. Color is.`));
  return (
    <Page>
      <PageHead title="Foundations" meta="151 tokens in 6 collections." />
      <div className="clist colls">{collections.map((c) => (
        <button key={c.id} type="button" onClick={() => open(c)}>
          <span className="th" data-k={c.id} data-ds-theme="default" data-mode="light">{thumbs[c.id]}</span>
          <span className="prin-t"><b>{c.name}</b><small>{c.say}</small></span>
          <span className="crow-s">{c.count}</span>
        </button>
      ))}</div>
      <Folds>
        <Fold summary="Need something that is not here?">
          <p>A new primitive, such as a theme's own orange, is a short request with one approval. A new semantic token, such as a color for danger, is a full proposal, because every theme has to map it.</p>
          <div className="acts"><Button size="sm" onClick={() => go("/foundations/color/new")}>Request a primitive</Button><Button size="sm" onClick={() => go("/foundations/color/new")}>Propose a semantic token</Button></div>
        </Fold>
      </Folds>
    </Page>
  );
}

const sem = semantic.flatMap(([, xs]) => xs);
const pt = (path: string, mode: Mode, theme = "default") => (mode === "dark" && theme === "default" && tints[path]) || pointsTo("color." + path, mode, theme);
/** Two halves of one swatch, each resolving the semantic token in its own mode. */
const Sw2 = ({ path, theme = "default" }: { path: string; theme?: string }) => (
  <span className="csw2">{(["light", "dark"] as Mode[]).map((m) => <i key={m} data-mode={m} data-ds-theme={theme} style={{ background: cssVar("color." + path) }} />)}</span>
);

type ColorTab = "roles" | "values" | "guide" | "act";
/** Color: which color do I use? A reference page, so every token is listed, semantic first. */
export function ColorPage() {
  const { nextRoute } = useReleases();
  const toast = useToast();
  const [tab, setTab] = useState<ColorTab>("roles");
  const [agentView, setAgentView] = useAgentView();
  const ramps = primitiveFamilies.map(([name, fam, theme]) => ({ name, theme, steps: tokens.filter((t) => t.type === "color" && t.path.startsWith(`color.${fam}.`)) }));

  let body;
  if (agentView && tab === "roles") body = <div className="csec"><p className="cmuted csmall">What an agent reads. The same source, with nothing left out.</p>
    <pre className="cpre">{`collection: color\nrule: use semantic tokens, never primitives\nsemantic:\n${semantic.map(([g, xs]) => `  # ${g.toLowerCase()}\n${xs.map(([, p, u]) => `  ${p}: { use: ${u.toLowerCase()}, light: ${pt(p, "light")}, dark: ${pt(p, "dark")} }`).join("\n")}`).join("\n")}`}</pre></div>;
  else if (tab === "roles") body = (
    <div className="tabp tabp-tight">
      <p className="cmuted">Semantic tokens say what a color is for. Each one points to a primitive, in light and in dark.</p>
      <Groups aside="Points to, light · dark">
        {semantic.map(([g, xs]) => (
          <Group key={g} title={g} count={xs.length}>
            <div className="clist roles">{xs.map(([n, p, u]) => (
              <button key={p} type="button" onClick={() => go(`/foundations/color/${p}`)}>
                <Sw2 path={p} /><span className="prin-t"><b>{n}</b><small className="cmono">{p}</small></span>
                <span className="role-u cmuted">{u}</span><span className="role-p cmono cmuted">{pt(p, "light")} · {pt(p, "dark")}</span>
              </button>
            ))}</div>
          </Group>
        ))}
      </Groups>
    </div>
  );
  else if (tab === "values") body = (
    <div className="tabp">
      <p className="cmuted">Primitives are the raw palette. Nothing uses them directly. Semantic tokens point to them.</p>
      <div className="ramps">{ramps.map((r) => (
        <div key={r.name} className="ramp-r"><span className="rh"><b>{r.name}</b><small>{r.theme ?? `${r.steps.length} steps`}</small></span>
          <span className="ramp">{r.steps.map((t) => {
            const v = String(t.value), light = contrast(v, hex("color.black")) > contrast(v, hex("color.white"));
            return <i key={t.path} tabIndex={0} data-ink={light ? "dark" : "light"} style={{ background: cssVar(t.path) }} aria-label={`${plainColor(t.path)}, ${v}`}>
              <b>{plainColor(t.path)}</b><span>{v.toUpperCase()}</span></i>;
          })}</span></div>
      ))}</div>
      <Folds>
        <Fold summary="Primitives that belong to a theme, 42"><p>Brasa and Carvão belong to Ginga Joga. Jeans and Linho belong to Ginga Rua. They live in Roda, and only their theme may point to them.</p></Fold>
        <Fold summary="Two contrast facts"><p>White text on Brasa 500 is {contrast(hex("color.brasa.500"), hex("color.carvao.0")).toFixed(1)} to 1 and fails, so Ginga Joga puts Carvão 900 on it. Brasa 600 is the one for white text, at {contrast(hex("color.brasa.600"), hex("color.carvao.0")).toFixed(1)} to 1. Limão always takes dark text.</p></Fold>
      </Folds>
    </div>
  );
  else if (tab === "guide") body = (
    <div className="tabp">
      <Section title="Always"><Rules>
        <RuleLine rule="Use a semantic token, never a primitive." why="Semantic tokens change with the theme and with dark mode. Primitives do not." decision="semantic-primitives" />
        <RuleLine rule="Text and its background pass contrast." why="Gloo checks every pair that is used together, in every theme." />
      </Rules></Section>
      <Section title="Recommended"><Rules><RuleLine rule="Keep Limão for fills, never for text." why="Limão text cannot be read on a light surface. On a Limão fill, text is always dark." decision="limao-fills" /></Rules></Section>
    </div>
  );
  else body = (
    <div className="tabp">
      <Section title="In progress"><Items>
        <Item title="Brasa 600 for white text on Ginga Joga" sub="A new primitive, from the Joga team" status="Ships Thursday" onClick={() => go(nextRoute)} />
        <Item title="A color for danger" sub="A new semantic token, from the Checkout team agent" status="In review" onClick={() => go("/proposals/p-142")} />
      </Items></Section>
      <Folds><Fold summary="History, 14 events"><p>Every change to a color, with who approved it.</p></Fold></Folds>
      <button type="button" className="clink-q" onClick={() => go("/record")}>Open the record</button>
    </div>
  );

  return (
    <ObjectPage back={["Foundations", "/foundations"]} title="Color" purpose="" meta="35 semantic tokens, built on 85 primitives."
      agentView={agentView} setAgentView={setAgentView} onPropose={() => {}} action={<Button variant="primary" leadingIcon={<Icon name="plus" />} onClick={() => go("/foundations/color/new")}>New token</Button>}
      tabs={[{ value: "roles", label: "Semantic", count: 35 }, { value: "values", label: "Primitive", count: 85 }, { value: "guide", label: "Guidelines" }, { value: "act", label: "Activity" }]}
      tab={tab} setTab={setTab}>
      {body}
    </ObjectPage>
  );
}

type TokTab = "use" | "guide" | "specs" | "code" | "rel" | "act";

/** One semantic token, with the same four tabs as a component. A tab with nothing yet shows the empty state. */
export function TokenPage({ path }: { path: string }) {
  const toast = useToast();
  const [tab, setTab] = useState<TokTab>("use");
  const [agentView, setAgentView] = useAgentView();
  const [theme, setTheme] = useState<ThemeId>("default");
  const found = sem.find(([, p]) => p === path);
  if (!found) return <Page><PageHead back={["Color", "/foundations/color"]} title="Not found" meta={`There is no color token called ${path}.`} /></Page>;
  const [name, , use] = found;
  const full = path === primaryAction.path;
  const isAction = path.startsWith("action.primary");
  const label = "action.primary.foreground";
  const ratio = (th: string) => contrast(hex("color." + path, "light", th), hex("color." + label, "light", th)).toFixed(1);
  const goRel = () => { setTab("rel"); };

  let body;
  if (agentView && tab === "use") body = <div className="csec"><p className="cmuted csmall">What an agent reads. The same source, with nothing left out.</p><pre className="cpre">{`token: color.${path}
kind: semantic         # use semantic tokens, never primitives
say: ${full ? "Fill of the one main action of a view." : use + "."}${full ? "\nwhy: It is how people find what they came to do.\npair: color.action.primary.foreground   # only this goes on it" : ""}
points_to:
${themes.map((t) => `  ${t.id}: { light: ${pt(path, "light", t.id)}, dark: ${pt(path, "dark", t.id)} }`).join("\n")}${full ? `\nstates: [action.primary.hover, action.primary.pressed]\nused_by: [${primaryAction.usedBy.map(([c]) => c.toLowerCase()).join(", ")}]\nfollows: [p3.one-primary, p4.tokens-only]` : "\nguidelines: none yet"}`}</pre></div>;
  else if (tab === "use") body = (
    <div className="tabp">
      <div className="tok-use">
        <div className="tstage">{(["light", "dark"] as Mode[]).map((m) => (
          <div key={m} className="tcell" data-mode={m} data-ds-theme={theme}>
            <em>{m === "light" ? "Light" : "Dark"}</em><span className="tv cmono">{pt(path, m, theme)}</span>
            <i className="tsw" style={{ background: cssVar("color." + path) }} />
            {isAction && <Button variant="primary" tabIndex={-1}>Pay now</Button>}
          </div>
        ))}</div>
        <div className="tok-ctrl"><span className="cmuted csmall">Theme</span>
          <Segmented label="Theme" value={theme} options={themes.map((t) => ({ value: t.id, label: t.name }))} onChange={setTheme} /></div>
      </div>
      {full && <Section title="Always">
        <Rules>
          <RuleLine rule="Only for the one main action of a view." why="It is how people find what they came to do." />
          <RuleLine rule="Put only Primary action label on it." why="The pair is checked for contrast in every theme." />
        </Rules>
        <button type="button" className="clink-q" onClick={() => setTab("guide")}>All guidelines, with examples</button>
      </Section>}
    </div>
  );
  else if (tab === "guide") body = full ? (
    <div className="tabp">
      <div className="two">
        <Section title="Use it for"><p className="cmuted">The fill of a primary Button, and of the confirm action in a Dialog.</p></Section>
        <Section title="Use something else for"><p className="cmuted">Text, borders or large areas. For text use Primary text. They look the same today and will not in every theme.</p></Section>
      </div>
      <Section title="In practice">
        <div className="dd">
          <figure><div className="shot ddf" data-dd="do" data-mode="light"><span className="ln" data-w="60" /><span className="ln" data-w="40" /><div className="shot-b"><span className="gb">Cancel</span><span className="gb" data-p>Pay now</span></div></div>
            <figcaption><DdLabel k="do" />The fill of the main action.</figcaption></figure>
          <figure><div className="shot ddf" data-dd="dont" data-mode="light" data-bar><span className="ln" data-w="60" /><div className="shot-b"><span className="gb" data-p>Pay now</span></div></div>
            <figcaption><DdLabel k="dont" />A header bar in the same color. The action stops standing out.</figcaption></figure>
        </div>
      </Section>
    </div>
  ) : (
    <Empty title="No guidelines yet" why="Say what this token is for and what it is not for. People read it here, and agents get it every time they use the token."
      write="Write guidelines" onWrite={() => toast("Opens the guidelines editor")} onAsk={() => toast("Gloo is drafting them. The draft comes to you as a proposal.")}
      note="Gloo drafts from where the token is used. The draft comes to you as a proposal." />
  );
  else if (tab === "specs") body = (
    <div className="tabp">
      <Section title="Points to" note="Primitive in light · dark">
        <Rows>{themes.map((t) => <Row key={t.id} label={t.name} mid={<span className="vals">{(["light", "dark"] as Mode[]).map((m) => (
          <span key={m} className="vv"><i data-mode={m} data-ds-theme={t.id} style={{ background: cssVar("color." + path) }} /><span className="cmono">{pt(path, m, t.id)}</span></span>
        ))}</span>} />)}</Rows>
      </Section>
      {full && <>
        <Folds>
          <Fold summary="Its states: hover and pressed"><Rows><Row label="Hover" mid={<span className="cmono">action.primary.hover</span>} onClick={() => go("/foundations/color/action.primary.hover")} />
            <Row label="Pressed" mid={<span className="cmono">action.primary.pressed</span>} onClick={() => go("/foundations/color/action.primary.pressed")} /></Rows></Fold>
          <Fold summary="Goes with: Primary action label"><p>Contrast {ratio("default")} to 1 in Ginga, {ratio("joga")} in Joga, {ratio("rua")} in Rua. All pass.</p></Fold>
        </Folds>
      </>}
    </div>
  );
  else if (tab === "code") body = <CodeTab name={name} code={tokenCode(path, full ? "The fill of the one main action of a view." : `${use}.`)} chans={tokenChannels}
    fold="These lines are written by Gloo from the token. Nobody edits them by hand. To change the color, propose a change to the token, and Gloo writes the new lines to every platform when it is released." />;
  else if (tab === "rel") {
    const rel = tokenRel(path, name);
    const n = (side: typeof rel.uses) => side.reduce((k, g) => k + g.nodes.length, 0);
    body = <RelationsTab name={name} rel={rel} about={name} maxH={760}
      center={path.startsWith("text.") ? <span className="ohub-aa" data-mode="light" data-ds-theme={theme} style={{ color: cssVar("color." + path) }}>Aa</span>
        : <div className="ohub-sw" data-mode="light" data-ds-theme={theme}><i style={{ background: cssVar("color." + path) }} /><small className="cmono">{path}</small></div>}
      numbers={[[n(rel.uses), n(rel.uses) === 1 ? "primitive it points to" : "primitives it points to"], [n(rel.usedBy), `places that use ${name}`], [rel.principles.length + rel.decisions.length, "rules and decisions behind it"]]}
      card={(x) => x.rows ?? []} />;
  }
  else body = (
    <div className="tabp">
      <p className="cmuted">Nothing is in progress on this token.</p>
      <Folds><Fold summary={full ? "History, 2 events" : "History, 1 event"}>
        <Rows>{(full ? primaryAction.history : [["20 Jan", "Created by Leandro"]]).map(([d, m]) => <Row key={d} label={d} mid={m} />)}</Rows>
      </Fold></Folds>
    </div>
  );

  return (
    <ObjectPage back={["Color", "/foundations/color"]} title={name} purpose={full ? "The fill of the one main action of a view." : `${use}.`}
      meta={<><span className="cmono">{path}</span>. A semantic color{full ? <>, <button type="button" className="clink" onClick={goRel}>used by {primaryAction.usedBy.length} components</button></> : "."}</>}
      agentView={agentView} setAgentView={setAgentView} onPropose={() => toast("Token editing in Canvas comes later in the prototype")}
      tabs={[{ value: "use", label: "Use" }, { value: "guide", label: "Guidelines" }, { value: "specs", label: "Specs" }, { value: "code", label: "Code" }, { value: "rel", label: "Relationships" }, { value: "act", label: "Activity" }]}
      tab={tab} setTab={setTab}>
      {body}
    </ObjectPage>
  );
}

const SAMPLE: Record<string, string> = { "type.price": "R$ 599", "type.body.default": "Light and cushioned, for every day.", "type.body.small": "Or 10 of R$ 59,90 with no interest",
  "type.label": "Add to bag", "type.caption": "New" };
type FTab = "values" | "guide" | "act";
/** Type, Spacing, Radius, Elevation and Size: the Color page's template, drawn in the client's look with the theme switch. */
export function FoundationPage({ f }: { f: Foundation }) {
  const toast = useToast();
  const [tab, setTab] = useState<FTab>("values");
  const [agentView, setAgentView] = useAgentView();
  const [theme, setTheme] = useState<ThemeId>("default");
  const ti = themes.findIndex((t) => t.id === theme);
  const value = (r: FRow) => (typeof r.values === "string" ? r.values : f.id === "radius" ? `${r.values[ti]} pixels` : r.values[ti]);
  const draw = (r: FRow) => {
    if (f.id === "type") return <span className={r.token.startsWith("type.title") || r.token === "type.display" ? "rd-title fd-t" : "fd-t"} style={{ fontSize: `${r.draw}px` }}>{SAMPLE[r.token] ?? "Roda Low"}</span>;
    if (f.id === "space") return <i className="fd-sp" style={{ width: r.draw }} />;
    if (f.id === "radius") return <i className="fd-rad" style={{ borderRadius: r.draw }} />;
    if (f.id === "elev") return <i className="fd-el" style={{ boxShadow: r.draw }} />;
    return <i className="fd-sz" style={{ height: r.draw, width: r.token.startsWith("size.control") ? "72px" : r.draw }} />;
  };
  let body;
  if (agentView && tab === "values") body = <div className="csec"><p className="cmuted csmall">What an agent reads. The same source, with nothing left out.</p>
    <pre className="cpre">{`collection: ${f.id}\nsay: ${f.purpose}\nmust:\n  - rule: ${f.rule[0]}\n    why: ${f.rule[1]}\ntokens:\n${f.rows.map((r) => `  ${r.token}: { use: ${r.use.toLowerCase()}, ${typeof r.values === "string" ? `value: ${r.values}` : themes.map((t, i) => `${t.id}: ${r.values[i]}`).join(", ")} }`).join("\n")}`}</pre></div>;
  else if (tab === "values") body = (
    <div className="tabp">
      <div className="fd-ctrl"><span className="cmuted csmall">Theme</span>
        <Segmented label="Theme" value={theme} options={themes.map((t) => ({ value: t.id, label: t.name }))} onChange={setTheme} /></div>
      <div className="fd-rows" data-k={f.id}>{f.rows.map((r) => (
        <div key={r.token} className="fd-row">
          <span className="fd-d" data-ds-theme={theme} data-mode="light">{draw(r)}</span>
          <span className="prin-t"><b>{r.name}</b><small className="cmono">{r.token}</small></span>
          <span className="fd-u cmuted">{r.use}</span>
          <span className="fd-v cmuted">{value(r)}</span>
        </div>
      ))}</div>
    </div>
  );
  else if (tab === "guide") body = (
    <div className="tabp">
      <Section title="Always"><Rules><RuleLine rule={f.rule[0]} why={f.rule[1]} /></Rules></Section>
      <Section title="Recommended"><Rules><RuleLine rule={f.recommend[0]} why={f.recommend[1]} /></Rules></Section>
    </div>
  );
  else body = (
    <div className="tabp">
      <p className="cmuted">Nothing is in progress here.</p>
      <Folds><Fold summary={`History, ${f.history.length} ${f.history.length === 1 ? "event" : "events"}`}><Rows>{f.history.map(([d, m]) => <Row key={d + m} label={d} mid={m} />)}</Rows></Fold></Folds>
      <button type="button" className="clink-q" onClick={() => go("/record")}>Open the record</button>
    </div>
  );
  return (
    <ObjectPage back={["Foundations", "/foundations"]} title={f.name} purpose={f.purpose} meta={f.meta}
      agentView={agentView} setAgentView={setAgentView} onPropose={() => toast("Token editing in Canvas comes later in the prototype")}
      tabs={[{ value: "values", label: "Tokens", count: f.rows.length }, { value: "guide", label: "Guidelines" }, { value: "act", label: "Activity" }]}
      tab={tab} setTab={setTab}>
      {body}
    </ObjectPage>
  );
}
