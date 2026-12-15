# ADR 0001: Five rules for calm screens

- Status: accepted
- Date: 2 Dec 2026
- Decided by: Leandro, after feedback from three designers on the coded Button slice

## Context

Three designers tried the coded Button slice. They agreed it was overwhelming: too much information at once. Canvas tested fine. The Button page and the proposal screens were too much.

The attention layers were applied between screens but not inside a screen. Every page showed everything, to everyone, all the time, and carried permanent copy explaining how Gloo works. The structure (sitemap, object model, flows) was not the problem.

## Decision

Every screen, current and future, follows five rules.

1. **One question per screen.** Each page answers one thing by default. The rest is one click away.
2. **Quiet when fine.** The normal state says nothing or one line. Only exceptions get space and color.
3. **Asked of you comes first.** If the page needs something from the viewer, that is the first thing shown. If not, the page does not talk about process.
4. **Explain on demand.** No permanent helper copy about how Gloo works. It goes in a fold, a tooltip or a first-run hint.
5. **Depth by intent.** Specs, history, relationships, the agent projection and similar sit behind a tab or a fold.

With a visual pass: one column (layout.page 880, layout.reading 800), no rails, no card border around every block, almost no badges, color only for what needs the viewer or for a real warning, layout.section stays at 40.

The rules are built once as shared pieces in `src/components/Calm.tsx` so they behave the same everywhere: status sentence, page head, the one line that asks, section, fold, quiet rows, two-line items, rules as sentences, flag, bottom bar.

## Consequences

- Object pages use four tabs by question: Use, Guidelines, Specs, Activity. Agent view is a quiet button.
- Proposal and release pages are one column with folds and a sticky bottom bar of at most two buttons plus More.
- The sidebar is a tree with icons. The only number is what waits on the viewer.
- A calmer page shows less of the model in one screenshot, so a demo needs more clicks to tell the story. The session view stays dense on purpose and carries the agent story.
- Calm only works if Gloo is reliable about raising exceptions. Nothing shown has to mean nothing wrong.
- Logic and tests did not change. This was a presentation change.
