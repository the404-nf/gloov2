# 0002. Versions of an item

Date: 15 Dec 2026. Status: accepted (Leandro, handoff 19).

## Context

A participant of Leandro's group proposed "snapshot, live version and master" for object pages. Gloo already had all three under its own words: the published version, earlier versions, and drafts and proposals. What was missing was a way to see an item at a version.

## Decision

- Every object page with versions has a version menu at the right of the tabs row. It changes what every tab shows. It is quiet on the current version and outlined off it.
- An earlier version is the whole page, read only, with a sunken bar. "Propose change" is hidden; Agent view stays and shows that version's projection.
- The next version shows only what is already approved. A draft is not a version.
- Compare is always against the current, side by side, and lists only what changed.
- An item with its own number uses it; one without uses Roda's version.
- The choice does not follow navigation.
- The words snapshot, live and master never appear in the interface.

## In the prototype

`src/lib/versions.ts` holds the model, the store and `compare()` (tested). `ObjectPage` draws the menu, the bar, compare and the versions rows. Only Button has content that really differs between versions; other items show the same page at an earlier version, and compare says nothing on the page changed (Roda's versions) or lists the history line of each version (Roda components, skills, agents).
