# Gloo prototype

Coded prototype of Gloo, the design infrastructure platform, built from the five approved design previews of the Button slice (foundation, shell and object page, Canvas, proposal/review/release, agent journey). Full functionality shown, mocked where needed: for investors, design partners, usability tests and the team's own reference.

## Rules

- The approved previews are the spec. Anything not designed gets a preview and Leandro's go before it is coded.
- No raw values in components. Every color, space, radius, size and type style comes from `tokens/*.json` through the generated CSS variables (`pnpm tokens`, emitted to `src/tokens/`, never edited by hand).
- Page rhythm comes from the layout tokens: `--layout-section` between page sections and between main column and rail (40), `--layout-group` between groups in a section or rail (24), `--layout-heading` from a section heading to its content (12). Leandro asked for generous section spacing on 2 Dec; new screens use these, never a raw space step for section gaps.
- Tokens are DTCG. Semantic tokens carry `$extensions.gloo.dark` (dark value) and `$extensions.gloo.usage` (usage context, which filters what pickers offer).
- Gloo's own design system grows as we build: a component is extracted the second time it appears and gets a contract with usage context in `contracts/`. Those contracts are the prototype's demo content.
- State is seed data plus localStorage, with "Reset prototype". The agent is a scripted replay. No server, no API key. The build is static and opens from any folder or link.
- Copy: concise, human, sentence case, no em dashes, no exclamation marks or emoji in product copy.
- Code: smallest correct change, one `node:test` self-check per non-trivial piece of logic, verify in a browser before saying it works.
- Don't commit or push unless Leandro asks.

## Commands

```bash
pnpm install
pnpm dev      # builds tokens, then Vite on :5173
pnpm test     # node:test self-checks
pnpm build    # tokens, typecheck, static build into dist/
```

## Layout

| Path | What |
|---|---|
| `tokens/` | DTCG token source: `primitive.json` (values), `semantic.json` (roles, light/dark, usage, type styles, elevation) |
| `scripts/` | Token emitter and its test |
| `src/tokens/` | Generated CSS variables and flat token list |
| `src/components/` | Gloo's own components |
| `contracts/` | Component contracts (added as components are extracted) |
