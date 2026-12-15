# Gloo prototype

A coded prototype of Gloo, a design infrastructure platform: a place where a company's design system (tokens, components, patterns, journeys, principles, decisions, brand and AI assets) is documented, governed and served to people and to AI agents.

The demo client is Ginga, an invented sneakers and clothes store, with its design infrastructure Roda. Everything is mocked: state is seed data plus localStorage, the agent is a scripted replay, there is no server and no API key. The interface is in Brazilian Portuguese by default, with English behind a switch in Your account.

## Run it

Needs Node 22 and pnpm.

```bash
pnpm install
pnpm dev      # builds the tokens, then Vite on http://localhost:5173
pnpm test     # node:test self-checks
pnpm build    # tokens, typecheck, static build into dist/
pnpm standalone   # one self-contained HTML file in dist-standalone/
```

The prototype opens at sign in. Any email and password work and lead to the organization home. "Reset prototype" in the sidebar puts every demo state back.

## Layout

| Path | What |
|---|---|
| `tokens/` | DTCG token source (values, semantic roles, themes) |
| `scripts/` | Token emitter, i18n extractor, standalone build |
| `src/tokens/` | Generated CSS variables, never edited by hand |
| `src/components/` | Gloo's own components |
| `src/i18n/` | The translation engine and the Portuguese dictionaries |
| `docs/` | Roadmap and decision records |

See `CLAUDE.md` for the working rules.
