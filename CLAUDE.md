# Notes for agents

- Every piece of user-facing text (interface strings, errors, docs, README, changelog) follows [CONTENT.md](CONTENT.md). It is Polemic's content style; where it says Polemic, read Molecule.
- Molecule isn't shown to anyone yet. Until it is, no page, menu, changelog or other app mentions it, and what the other apps and the server do with it stays behind the feature `molecule` (`docs/feature-flags.md` in Scholarkit). Its address works already, for trying it: search engines are told to leave it out (`docker/web/Caddyfile`).
- The interface follows the Polemic UI kit, as the other apps do: the editor package's tokens (mauve grays), with cobalt `#3065CC` as Molecule's one tint (`src/index.css`), 28px rows, sentence case. Atoms have colors of their own only when someone asks for them.
- The engine is `packages/molecule` (`@scholarkit/molecule`): no interface and no text of its own language in it. The screens and their words are in `packages/molecule-editor`, shared with Cursive and Polemic: a change there is a change to those apps too.
- What the checks say has to be right: a formula, R or S, or a balance that is wrong is worse than none. `packages/molecule` has tests for each, with the expected values from elsewhere.
- A file or link holds the whole drawing, with what someone measured. Whatever shares one says so first, and what is published leaves it out.
- Names are looked up through our own server, and in PubChem only when someone clicks Look up its names.
- What every small app has (kept documents, links, undo, toasts, the header's look) is in `packages/small-app` (`@scholarkit/small-app`). It holds no text.
- Before you push: `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` for `@scholarkit/molecule-app`, `@scholarkit/molecule-editor` and `@scholarkit/molecule`.
