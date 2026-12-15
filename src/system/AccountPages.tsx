// Your account, Sign in and Join by invite (handoff 13). Sign in and Join have no sidebar.
import { useState, type ReactNode } from "react";
import { GlooLogo } from "../components/GlooLogo.tsx";
import { Button } from "../components/Button.tsx";
import { Page, PageHead, Row, Rows, Section } from "../components/Calm.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { useToast } from "../components/Toast.tsx";
import { CHANGED_LINE, FOLLOWS, joinSentence, nameFromEmail, REACH, REACH_START, type Reach } from "../data/org.ts";
import { applyJoin, rodaInvites } from "../data/team.ts";
import { usePersisted } from "../lib/persist.ts";
import { useLooks, type Looks } from "../lib/looks.ts";
import { useLang, type Lang } from "../i18n/lang.ts";
import { go } from "../lib/router.ts";
import { useReview } from "../review/useReview.ts";
import { Pick } from "./TeamJobs.tsx";
import { useTeam } from "./useTeam.ts";
import { arrive } from "./useOnboard.ts";
import { CONNECTED, FOUND, LOOK_LATER, PLACES, togglePlace, type Place } from "../data/onboarding.ts";
import "./team.css";
import "./account.css";

/** Your account: the same page in the organization's sidebar and in Roda's. */
export function AccountPage() {
  const toast = useToast();
  const { viewer } = useReview();
  const { looks, setLooks } = useLooks();
  const { lang, setLang } = useLang();
  const [reach, setReach] = usePersisted<Reach>("reach", REACH_START);
  const ana = viewer === "ana";
  const soon = (what: string) => () => toast(`${what} is not designed yet`);
  const change = (what: string) => <button type="button" className="clink" onClick={soon(what)}>Change</button>;
  const sel = (k: keyof Reach, label: string) => <Pick size="sm" label={label} value={reach[k]} options={REACH[k]} onChange={(v) => setReach((r) => ({ ...r, [k]: v }))} />;
  return (
    <Page>
      <PageHead title="Your account" meta="Yours, wherever you work in Gloo." />
      <Section title="You">
        <Rows>
          <Row label="Name" mid={ana ? "Ana Lima" : "Leandro Gravallos"} status={change("Changing your name")} />
          <Row label="Email" mid={ana ? "ana.lima@ginga.example" : "leandro@ginga.example"} status={change("Changing your email")} />
          <Row label="Password" mid="Changed 3 months ago" status={change("Changing your password")} />
          <Row label="Also signs in with" mid="Google" />
        </Rows>
      </Section>
      <Section title="How Gloo reaches you">
        <Rows>
          <Row label="Waits on you" mid={<span className="cmuted">A review, a conflict, a request</span>} status={sel("waits", "Waits on you")} />
          <Row label="Changed for you" mid={<span className="cmuted">What changed in what you use or follow</span>} status={sel("changed", "Changed for you")} />
          <Row label="Urgent" mid={<span className="cmuted">A release broke something you use</span>} status={sel("urgent", "Urgent")} />
          <Row label="Quiet hours" mid={<span className="cmuted">19:00 to 08:00, and weekends</span>} status={change("Changing quiet hours")} />
        </Rows>
        <p className="cmuted csmall">{CHANGED_LINE[reach.changed]}</p>
      </Section>
      <Section title="You follow">
        <span className="jchips">
          {FOLLOWS.map(([n, r, comp]) => <button key={n} type="button" className="onode" data-k={comp ? "comp" : "plain"} onClick={() => go(r)}>{n}</button>)}
          <button type="button" className="clink" onClick={soon("Choosing what you follow")}>Choose</button>
        </span>
        <p className="cmuted csmall">Gloo tells you when these change, and when something they use changes. What you look after is followed for you.</p>
      </Section>
      <Section title="Looks">
        <div><Segmented<Looks> label="Looks" value={looks} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }, { value: "system", label: "Same as my computer" }]} onChange={setLooks} /></div>
      </Section>
      <Section title="Language">
        <div><Segmented<Lang> label="Language" value={lang} options={[{ value: "pt", label: "Português (Brasil)" }, { value: "en", label: "English" }]} onChange={setLang} /></div>
      </Section>
      <div><Button variant="quiet" onClick={() => go("/sign-in")}>Sign out</Button></div>
    </Page>
  );
}

/** A page with no sidebar: the Gloo mark, then one card. */
function Solo({ children }: { children: ReactNode }) {
  return <div className="solo"><div className="solo-c"><div className="solo-br"><GlooLogo size="entry" /></div>{children}</div></div>;
}
const Field = ({ label, extra, children }: { label: string; extra?: ReactNode; children: ReactNode }) => (
  <label className="solo-f"><span className="solo-l"><span>{label}</span>{extra}</span>{children}</label>
);

export function SignInPage() {
  const toast = useToast();
  const [email, setEmail] = useState("ana.lima@ginga.example");
  const [pw, setPw] = useState("correcthorse");
  const [sent, setSent] = useState(false);
  if (sent) return (
    <Solo>
      <h1 className="solo-h">Check your email</h1>
      <p>If {email.trim() || "that email"} has an account, a link to sign in is on its way. It works for 15 minutes, once.</p>
      <div className="tjbtns"><Button variant="quiet" onClick={() => toast("Sent again")}>Send again</Button><Button variant="quiet" onClick={() => setSent(false)}>Use another email</Button></div>
    </Solo>
  );
  return (
    <Solo>
      <h1 className="solo-h">Sign in</h1>
      <form className="solo-form" onSubmit={(e) => { e.preventDefault(); go("/org"); }}>
        <Field label="Work email"><input className="mkin" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
        <Field label="Password" extra={<button type="button" className="clink" onClick={() => toast("A forgotten password is not designed yet")}>Forgot it?</button>}>
          <input className="mkin" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
        </Field>
        <Button type="submit" variant="primary" size="lg" disabled={!email.trim() || !pw}>Sign in</Button>
      </form>
      <div className="solo-or"><span>or</span></div>
      <Button size="lg" onClick={() => go("/org")}>Continue with Google</Button>
      <Button size="lg" onClick={() => setSent(true)}>Email me a link</Button>
      <Button variant="quiet" size="lg" onClick={() => toast("Single sign-on is not designed yet")}>Use single sign-on</Button>
      <p className="cmuted csmall solo-c-t">New to Gloo? <button type="button" className="clink" onClick={() => go("/sign-up")}>Start here</button></p>
    </Solo>
  );
}

const DEMO_INVITE = { email: "bia.costa@ginga.example", role: "Contributor" as const };

export function JoinPage() {
  const { t, update } = useTeam();
  const inv = rodaInvites(t)[0] ?? DEMO_INVITE;
  const [name, setName] = useState(nameFromEmail(inv.email));
  const [pw, setPw] = useState("");
  const join = () => { update((x) => applyJoin(x, inv.email, name)); arrive({ name: name.trim(), role: inv.role }); go("/overview"); };
  return (
    <Solo>
      <h1 className="solo-h">Join Roda</h1>
      <p>{joinSentence("Leandro Gravallos", inv.role)}</p>
      <form className="solo-form" onSubmit={(e) => { e.preventDefault(); if (name.trim() && pw.length >= 12) join(); }}>
        <Field label="Your name"><input className="mkin" type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></Field>
        <div className="solo-f"><span className="solo-l"><span>Email</span></span><b className="solo-em">{inv.email}</b></div>
        <Field label="Choose a password"><input className="mkin" type="password" value={pw} placeholder="At least 12 characters" onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></Field>
        <Button type="submit" variant="primary" size="lg" disabled={!name.trim() || pw.length < 12}>Join Roda</Button>
      </form>
      <Button size="lg" disabled={!name.trim()} onClick={join}>Join with Google</Button>
      <p className="cmuted csmall solo-c-t">The invite is for this email only.</p>
    </Solo>
  );
}

// ---------- Onboarding (handoff 14): sign up and three setup steps. No tour. ----------

export function SignUpPage() {
  const [f, setF] = useState({ name: "Leandro Gravallos", email: "leandro@ginga.example", pw: "correcthorse1", org: "Ginga" });
  const field = (k: keyof typeof f, label: string, type = "text", ac?: string) => (
    <Field label={label}><input className="mkin" type={type} value={f[k]} autoComplete={ac} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></Field>
  );
  const ok = f.name.trim() && f.email.trim() && f.pw && f.org.trim();
  return (
    <Solo>
      <h1 className="solo-h">Start with Gloo</h1>
      <form className="solo-form" onSubmit={(e) => { e.preventDefault(); if (ok) go("/setup/1"); }}>
        {field("name", "Your name", "text", "name")}
        {field("email", "Work email", "email", "email")}
        {field("pw", "Password", "password", "new-password")}
        {field("org", "Your organization", "text", "organization")}
        <Button type="submit" variant="primary" size="lg" disabled={!ok}>Create account</Button>
      </form>
      <Button size="lg" onClick={() => go("/setup/1")}>Continue with Google</Button>
      <p className="cmuted csmall solo-c-t">Invited by someone? Use the link in the email.</p>
    </Solo>
  );
}

type Setup = { places: Place[]; docs: boolean; name: string };
const SETUP_START: Setup = { places: ["figma", "code", "docs"], docs: false, name: "Roda" };

function SetupFrame({ step, children }: { step: number; children: ReactNode }) {
  return (
    <div className="setup">
      <header className="setup-h"><GlooLogo size="entry" /><span className="cmuted csmall">Step {step} of 3</span></header>
      <div className="setup-b">{children}</div>
    </div>
  );
}

export function SetupPage({ step }: { step: 1 | 2 | 3 }) {
  const [s, setS] = usePersisted<Setup>("setup", SETUP_START);
  const nowhere = s.places.includes("nowhere");
  const n = s.name.trim();
  if (step === 1) return (
    <SetupFrame step={1}>
      <h1 className="solo-h">Where does your design system live today?</h1>
      <p className="cmuted">Choose all that apply. Gloo starts from what you already have.</p>
      <div className="mkopts mkopts-2" role="group" aria-label="Where it lives">{PLACES.map(([id, b, l]) => (
        <button key={id} type="button" role="checkbox" aria-checked={s.places.includes(id)} className="mkopt setup-o" onClick={() => setS({ ...s, places: togglePlace(s.places, id) })}>
          <span className="setup-ck" aria-hidden /><b>{b}</b><span>{l}</span>
        </button>
      ))}</div>
      <div className="setup-f"><Button variant="primary" disabled={!s.places.length} onClick={() => go(nowhere ? "/setup/3" : "/setup/2")}>Continue</Button></div>
    </SetupFrame>
  );
  if (step === 2) return (
    <SetupFrame step={2}>
      <h1 className="solo-h">Connect them</h1>
      <p className="cmuted">Gloo only reads for now. Nothing changes in Figma or in your code.</p>
      <Rows>{s.places.filter((p): p is Exclude<Place, "nowhere"> => p !== "nowhere").map((p) => {
        const [label, what, on] = CONNECTED[p];
        const connected = on || (p === "docs" && s.docs);
        return <Row key={p} label={label} mid={connected ? what : <span className="cmuted">Storybook</span>}
          status={connected ? <span className="cmuted csmall">Connected</span> : <Button size="sm" onClick={() => setS({ ...s, docs: true })}>Connect</Button>} />;
      })}</Rows>
      <div className="setup-f"><Button variant="quiet" onClick={() => go("/setup/1")}>Back</Button><Button variant="primary" onClick={() => go("/setup/3")}>Read my system</Button></div>
    </SetupFrame>
  );
  return (
    <SetupFrame step={3}>
      {nowhere ? <>
        <h1 className="solo-h">Give it a name</h1>
        <p className="cmuted">An empty one. You build it in Gloo.</p>
      </> : <>
        <h1 className="solo-h">This is what Gloo found</h1>
        <p className="cmuted">Read in 4 minutes. Gloo only read. Nothing changed in Figma or in your code.</p>
        <Section title="Ready"><Rows>{FOUND.map(([l, m, st]) => <Row key={l} label={l} mid={m} status={<span className="cmuted csmall">{st}</span>} />)}</Rows></Section>
        <Section title="Needs a look, later">
          <Rows>{LOOK_LATER.map(([l, m]) => <Row key={l} label={l} mid={m} />)}</Rows>
          <p className="cmuted csmall">None of this stops you. It will wait in Health.</p>
        </Section>
      </>}
      <Section title={nowhere ? "Name" : "Give it a name"}>
        <input className="mkin" type="text" value={s.name} aria-label="Name of the design infrastructure" onChange={(e) => setS({ ...s, name: e.target.value })} />
      </Section>
      <div className="setup-f">
        <Button variant="quiet" onClick={() => go(nowhere ? "/setup/1" : "/setup/2")}>Back</Button>
        <Button variant="primary" disabled={!n} onClick={() => { arrive({ name: "Leandro Gravallos", role: "Owner" }); go("/overview"); }}>{n ? `Open ${n}` : "Open"}</Button>
      </div>
    </SetupFrame>
  );
}
