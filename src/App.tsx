import { Shell } from "./shell/Shell.tsx";
import { crumbLinks } from "./lib/crumbs.ts";
import { ComponentPage, returnToTab } from "./pages/ComponentPage.tsx";
import { GuidelinesEditor } from "./system/GuidelinesEditor.tsx";
import { RecordPage } from "./system/RecordPage.tsx";
import { Placeholder } from "./pages/Placeholder.tsx";
import { ToastProvider, useToast } from "./components/Toast.tsx";
import { Canvas } from "./canvas/Canvas.tsx";
import { nav, themes, type ThemeId } from "./data/elos.ts";
import { go, useRoute } from "./lib/router.ts";
import { usePersisted } from "./lib/persist.ts";
import { ProposalPage } from "./review/ProposalPage.tsx";
import { ProposalsList } from "./review/ProposalsList.tsx";
import { ReleasePage } from "./review/ReleasePage.tsx";
import { ReleasesPage } from "./review/ReleasesPage.tsx";
import { useReleases } from "./review/useReleases.ts";
import { propose, useReview } from "./review/useReview.ts";
import { SessionPage } from "./agent/SessionPage.tsx";
import { AgentProposalPage } from "./agent/AgentProposalPage.tsx";
import { Release540Page } from "./agent/Release540Page.tsx";
import { OverviewPage } from "./system/OverviewPage.tsx";
import { HealthPage } from "./system/HealthPage.tsx";
import { PrinciplePage, PrinciplesPage } from "./system/PrinciplesPage.tsx";
import { ColorPage, FoundationPage, FoundationsPage, TokenPage } from "./system/FoundationsPages.tsx";
import { foundations } from "./data/foundations.ts";
import { ComponentsPage } from "./system/ComponentsPage.tsx";
import { AddAgentPage, InvitePage, NewAgentPage } from "./system/TeamJobs.tsx";
import { useTeam } from "./system/useTeam.ts";
import { CompareThemesPage, IntegrationsPage, TeamPage, ThemesPage } from "./system/GovernancePages.tsx";
import { semantic } from "./data/system.ts";
import { DecisionPage, DecisionsPage, WriteDecisionPage } from "./system/DecisionsPages.tsx";
import { findDecision } from "./data/decisions.ts";
import { BusinessContextPage, JourneyPage, JourneysPage } from "./system/JourneyPages.tsx";
import { findJourney } from "./data/journeys.ts";
import { AgentPage, AiAssetsPage, KnowledgePage, SkillPage } from "./system/AiPages.tsx";
import { PersonPage } from "./system/PersonPage.tsx";
import { PatternPage, PatternsPage } from "./system/PatternPages.tsx";
import { NewDiPage, OrgPage, OrgPeoplePage, OrgSettingsPage, OrgShell, SharedPage } from "./system/OrgPage.tsx";
import { AccountPage, JoinPage, SetupPage, SignInPage, SignUpPage } from "./system/AccountPages.tsx";
import { NewComponentPage, NewTokenPage } from "./system/NewPages.tsx";
import { NewCanvas } from "./canvas/NewCanvas.tsx";
import { findPerson } from "./data/people.ts";
import { findRoda } from "./data/roda.ts";
import { findPattern } from "./data/patterns.ts";
import { RodaComponentPage } from "./system/RodaComponentPage.tsx";
import { BrandArchitecturePage, BrandPage, LogoPage, VoicePage } from "./system/BrandPages.tsx";

export function App() {
  const route = useRoute();
  const [stored, setTheme] = usePersisted<ThemeId>("theme", "default");
  // A theme stored under an old name (before Ginga) falls back to the base.
  const theme: ThemeId = themes.some((x) => x.id === stored) ? stored : "default";
  const label = nav.find((n) => n.kind !== "group" && n.route === route)?.label ?? "Page";
  const isButton = route === "/components/button";
  const { proposal, viewer } = useReview();
  const isProp = route === "/proposals/current";
  const { nextVersion } = useReleases();
  const { team } = useTeam();
  const agentRoutes: Record<string, [string[], React.ReactNode]> = {
    "/integrations": [["Integrations"], <IntegrationsPage />],
    "/team": [["Team"], <TeamPage />],
    "/team/session": [["Team", "Checkout team agent"], <SessionPage />],
    "/integrations/session": [["Team", "Checkout team agent"], <SessionPage />],
    "/themes": [["Themes and variations"], <ThemesPage />],
    "/themes/compare": [["Themes and variations", "Compare themes"], <CompareThemesPage />],
    "/proposals/p-142": [["Proposals", "Add a Destructive Button"], <AgentProposalPage />],
    "/releases": [["Releases"], <ReleasesPage />],
    "/record": [["Record"], <RecordPage />],
    "/releases/5.4.0": [["Releases", "Roda 5.4.0"], <Release540Page />],
    ["/releases/" + nextVersion]: [["Releases", "Roda " + nextVersion], <ReleasePage />],
    "/overview": [["Overview"], <OverviewPage />],
    "/health": [["Health"], <HealthPage />],
    "/principles": [["Principles"], <PrinciplesPage />],
    "/principles/one-primary": [["Principles", "One primary action per view"], <PrinciplePage />],
    "/foundations": [["Foundations"], <FoundationsPage />],
    "/foundations/color": [["Foundations", "Color"], <ColorPage />],
    "/components": [["Components"], <ComponentsPage />],
    "/brand": [["Brand"], <BrandPage />],
    "/ai-assets": [["AI assets"], <AiAssetsPage />],
    "/ai-assets/skills/review-a-screen": [["AI assets", "Review a screen"], <SkillPage />],
    "/team/agents/roda-guide": [["Team", "Roda guide"], <AgentPage />],
    "/team/invite": [["Team", "Invite people"], <InvitePage />],
    "/account": [["Your account"], <AccountPage />],
    "/team/agents/new": [["Team", "Add an agent"], <AddAgentPage />],
    "/team/agents/new/make": [["Team", "New agent"], <NewAgentPage />],
    "/ai-assets/knowledge/customer-research-2026": [["AI assets", "Customer research 2026"], <KnowledgePage />],
    "/brand/logo": [["Brand", "Logo"], <LogoPage />],
    "/patterns": [["Patterns"], <PatternsPage />],
    "/components/new": [["Components", "New component"], <NewComponentPage />],
    "/foundations/color/new": [["Foundations", "Color", "New token"], <NewTokenPage />],
    "/brand/architecture": [["Brand", "Brand architecture"], <BrandArchitecturePage />],
    "/brand/voice": [["Brand", "Tone of voice"], <VoicePage />],
  };
  /** Pages a breadcrumb can link to: every fixed page, plus the lists built per route below. */
  const crumbPages: [string, string[]][] = [...Object.entries(agentRoutes).map(([r, [c]]): [string, string[]] => [r, c]),
    ["/decisions", ["Decisions"]], ["/journeys", ["Journeys"]], ["/business", ["Business context"]], ["/proposals", ["Proposals"]]];
  if (route === "/decisions") agentRoutes[route] = [["Decisions"], <DecisionsPage />];
  else if (route.startsWith("/decisions/about/")) { const a = decodeURIComponent(route.slice(17)); agentRoutes[route] = [["Decisions"], <DecisionsPage key={a} about={a} />]; }
  else if (route === "/decisions/new" || route.startsWith("/decisions/new/")) { const st = (route.split("/")[3] ?? "blank") as "blank" | "proposal" | "slack"; agentRoutes[route] = [["Decisions", "New decision"], <WriteDecisionPage key={st} start={st} />]; }
  else if (route.startsWith("/decisions/")) { const id = route.slice(11); agentRoutes[route] = [["Decisions", findDecision(id)?.title ?? "Decision"], <DecisionPage key={id} id={id} />]; }
  if (route === "/journeys") agentRoutes[route] = [["Journeys"], <JourneysPage />];
  else if (route.startsWith("/journeys/") && findJourney(route.slice(10))) { const j = findJourney(route.slice(10))!; agentRoutes[route] = [["Journeys", j.title], <JourneyPage key={j.id} j={j} />]; }
  else if (route === "/business" || route.startsWith("/business/")) { const k = route.slice(10) || undefined; agentRoutes[route] = [["Business context"], <BusinessContextPage key={k} entry={k} />]; }
  const who = route.startsWith("/team/people/") ? findPerson(route.slice(13), team) : undefined;
  if (who) agentRoutes[route] = [["Team", who.name], <PersonPage key={who.name} m={who} />];
  const tokenPath = route.startsWith("/foundations/color/") && route !== "/foundations/color/new" ? route.slice("/foundations/color/".length) : null;
  if (tokenPath) agentRoutes[route] = [["Foundations", "Color", semantic.flatMap(([, xs]) => xs).find(([, p]) => p === tokenPath)?.[0] ?? tokenPath], <TokenPage key={tokenPath} path={tokenPath} />];
  const fd = foundations.find((f) => f.route === route);
  if (fd) agentRoutes[route] = [["Foundations", fd.name], <FoundationPage key={fd.id} f={fd} />];
  const pd = route.startsWith("/patterns/") ? findPattern(route.slice(10)) : undefined;
  if (pd) agentRoutes[route] = [["Patterns", pd.name], <PatternPage key={pd.id} p={pd} theme={theme} setTheme={setTheme} />];
  const rc = route.startsWith("/components/") ? findRoda(route.slice(12)) : undefined;
  if (rc) agentRoutes[route] = [["Components", rc.name], <RodaComponentPage key={rc.slug} c={rc} theme={theme} setTheme={setTheme} />];
  const ag = agentRoutes[route];
  const crumbs = ag ? ag[0] : isButton ? ["Components", "Button"] : isProp ? ["Proposals", proposal.name] : route.startsWith("/components/") ? ["Components", label] : [label];
  const page = ag ? ag[1] : isButton ? <ComponentPage theme={theme} /> : isProp ? <ProposalPage /> : route === "/proposals" ? <ProposalsList /> : <Placeholder title={label} />;
  if (route === "/components/new/canvas") return <ToastProvider><NewCanvas /></ToastProvider>;
  if (route === "/components/button/guidelines/edit") return <ToastProvider><GuidelinesEditor theme={theme} onExit={() => { returnToTab("guidelines"); go("/components/button"); }} /></ToastProvider>;
  if (route === "/org") return <ToastProvider><OrgPage /></ToastProvider>;
  if (route === "/org/shared") return <ToastProvider><SharedPage /></ToastProvider>;
  if (route === "/org/people") return <ToastProvider><OrgPeoplePage /></ToastProvider>;
  if (route === "/org/settings") return <ToastProvider>{viewer === "ana" ? <OrgPage /> : <OrgSettingsPage />}</ToastProvider>;
  if (route === "/org/new") return <ToastProvider><NewDiPage /></ToastProvider>;
  if (route === "/org/invite") return <ToastProvider><OrgShell here="people"><InvitePage org /></OrgShell></ToastProvider>;
  if (route === "/org/account") return <ToastProvider><OrgShell here="account"><AccountPage /></OrgShell></ToastProvider>;
  if (route === "/sign-in") return <ToastProvider><SignInPage /></ToastProvider>;
  if (route === "/join") return <ToastProvider><JoinPage /></ToastProvider>;
  if (route === "/sign-up") return <ToastProvider><SignUpPage /></ToastProvider>;
  if (/^\/setup\/[123]$/.test(route)) { const st = Number(route.slice(7)) as 1 | 2 | 3; return <ToastProvider><SetupPage key={st} step={st} /></ToastProvider>; }
  if (route === "/components/button/canvas/destructive") return <ToastProvider><CanvasRoute theme={theme} story="destructive" /></ToastProvider>;
  if (route === "/components/button/canvas") return <ToastProvider><CanvasRoute theme={theme} /></ToastProvider>;
  return (
    <ToastProvider>
      <Shell route={route} crumbs={crumbs} links={crumbLinks(crumbs, crumbPages)} scope={isButton || isProp || route === "/proposals/p-142" ? "Button" : ag ? ag[0][ag[0].length - 1] : label} theme={theme} setTheme={setTheme}>
        {page}
      </Shell>
    </ToastProvider>
  );
}

/** Canvas takes the whole window. Open proposal lands on the proposal page: the focus moment is over. */
function CanvasRoute({ theme, story }: { theme: string; story?: "destructive" }) {
  const toast = useToast();
  if (story) return <Canvas key={story} theme={theme} story={story} onExit={() => go("/components/button")}
    onProposed={() => { go("/proposals/p-142"); toast("This variant is already proposed, as Add a Destructive Button."); }} />;
  return <Canvas key="button" theme={theme} onExit={() => go("/components/button")}
    onProposed={(d, name, justification) => { propose({ id: "mine", draft: d, name, justification, at: Date.now() }); go("/proposals/current"); toast("Proposed. Ana is asked to review."); }} />;
}
