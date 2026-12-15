import { Avatar } from "../components/Avatar.tsx";
import { Icon } from "../components/Icon.tsx";
import { people } from "../data/elos.ts";
import { cssVar, themeName, type Mode } from "../lib/tokens.ts";
import { danger, worstContrast, type GlooEvent } from "./story.ts";

/** Outside agents are square with a terminal mark; Gloo's own agents use the spark. People stay round. */
export const ExtAv = ({ size = 20 }: { size?: number }) => <span className="ext-av" style={{ width: size, height: size }}><Icon name="term" size={Math.round(size * 0.6)} /></span>;
export const GlooAv = () => <span className="agent-av"><Icon name="spark" size={12} /></span>;

export const AGENT = "Checkout team agent";

export function EventRow({ e }: { e: GlooEvent }) {
  const av = e.who === "agent" ? <ExtAv /> : e.who === "gloo" ? <GlooAv /> : e.who === "lint" ? <Avatar person={people.lint} size={20} /> : <Avatar person={people[e.who]} size={20} />;
  const name = e.who === "agent" ? AGENT : e.who === "gloo" ? "Gloo" : e.who === "lint" ? "Lint agent" : people[e.who].name;
  return (
    <div className="ev">{av}<div><b>{name}</b> <span className="muted">{e.what}</span>{e.detail && <div className="muted t-caption">{e.detail}</div>}</div><span className="t-caption muted">{e.time}</span></div>
  );
}

/** The Destructive variant as proposed: each theme in light, then dark. Default, hover, pressed, worst label contrast. */
export function DangerPreviews({ revised, flag }: { revised: boolean; flag?: boolean }) {
  return (
    <div className="dpv">
      {(["light", "dark"] as Mode[]).flatMap((mode) => ["default", "joga", "rua"].map((th) => {
        const m = danger(th, mode, revised);
        const flagged = flag && th === "joga" && mode === "dark";
        return (
          <div key={mode + th} className="dpv-r" data-mode={mode} data-ds-theme={th} data-flag={flagged || undefined}>
            <span className="dpv-l">{th === "default" ? "Default" : themeName(th).replace("Roda ", "")}<small>{mode}</small></span>
            {(["bg", "hover", "pressed"] as const).map((s) => (
              <span key={s} className="dpv-c"><span className="dbt" style={{ background: cssVar(m[s]), color: cssVar(m.fg) }}><Icon name="trash" size={14} />Delete</span><small>{s === "bg" ? "Default" : s === "hover" ? "Hover" : "Pressed"}</small></span>
            ))}
            <span className="dpv-k">{worstContrast(th, mode, revised).toFixed(1)}:1</span>
            {flagged && <span className="ppin">1</span>}
          </div>
        );
      }))}
    </div>
  );
}
