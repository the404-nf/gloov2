// Portuguese, by English source text, in the four parts of handoff 17. The words come from the glossary
// "Gloo em português: glossário". Keys with {name} are patterns; {n...} placeholders match numbers.
import shell from "./shell.ts";
import team from "./team.ts";
import system from "./system.ts";
import foundations from "./foundations.ts";
import patterns from "./patterns.ts";
import brand from "./brand.ts";
import ai from "./ai.ts";
import governance from "./governance.ts";
import object from "./object.ts";
import ginga from "./ginga.ts";
import review from "./review.ts";
import canvas from "./canvas.ts";
import agent from "./agent.ts";
import work from "./work.ts";
import roda from "./roda.ts";
import flows from "./flows.ts";
export const parts = { shell, team, system, foundations, patterns, brand, ai, governance, object, ginga, review, canvas, agent, work, roda, flows } as Record<string, Record<string, string>>;
export const pt: Record<string, string> = Object.assign({}, ...Object.values(parts));
