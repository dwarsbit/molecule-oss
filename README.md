<p align="center">
  <img src="assets/app-icon.svg" alt="Molecule app icon" height="80">
</p>

<h1 align="center">Molecule</h1>

<p align="center">
  <strong>Bond, react, balance</strong><br>
  Draw chemical structures and reactions that are checked as you go.
</p>

<p align="center">
  <a href="https://github.com/dwarsbit/molecule-oss/actions/workflows/ci.yml"><img src="https://github.com/dwarsbit/molecule-oss/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/dwarsbit/molecule-oss?color=3065CC" alt="License"></a>
  <a href="https://molecule.scholarkit.app"><img src="https://img.shields.io/badge/platform-browser-3065CC" alt="Platform: the browser"></a>
</p>

<p align="center">
  <a href="https://molecule.scholarkit.app">Open Molecule</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="https://github.com/dwarsbit/polemic-oss">Polemic</a> ·
  <a href="https://github.com/dwarsbit/cursive-oss">Cursive</a>
</p>

<p align="center">
  <img src="assets/readme/reaction.png" alt="The synthesis of aspirin in Molecule, with a check that says the reaction is balanced and a table of amounts with a yield of 80.5%." width="800">
</p>

Molecule is an app for chemistry, for courses, lab reports and papers. Draw a
structure or a reaction, see its formula and mass and what is wrong with it,
and take the drawing to a paper, a page or a slide.

It runs in the browser, at
[molecule.scholarkit.app](https://molecule.scholarkit.app), and is one of
[the Scholarkit apps](#the-scholarkit-apps). Molecule is still being tested: the
website and the other apps don't show it yet.

## Features

- **Draw**: bonds, rings, wedges, charges, lone pairs and short names such as
  OMe. Or start from a name, SMILES or a Molfile.
- **Facts**: the formula, the molar and exact mass, the share of each element,
  and R and S.
- **Checks**: an atom with too many bonds, with a way to fix it, and a reaction
  that isn't balanced, with the numbers that balance it.
- **Curved arrows**: Molecule follows the arrows of a mechanism and says
  whether they give the products you drew.
- **Amounts**: fill in what you weighed and see the moles, the equivalents, what
  runs out first and the yield.
- **Names**: common molecules by name. With a Scholarkit account, others too,
  and the names of what you drew.
- **Export**: PDF, SVG, PNG, LaTeX code, Molfile and SMILES, in the size that
  journals of the ACS ask for or larger for a slide.
- **Save to a project**: with a Scholarkit account, put a drawing in Cursive,
  Polemic or Binder, and open it from there again.
- **Links**: a link holds a copy of the whole drawing.

## The Scholarkit apps

Molecule comes next to eleven other open-source apps for students and academics.

| App                                         | What it's for                                                   | Source code                                              |
| ------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------- |
| [Binder](https://scholarkit.app/binder)     | Collect, read and understand your sources                       | [binder-oss](https://github.com/dwarsbit/binder-oss)     |
| [Polemic](https://scholarkit.app/polemic)   | Write, compile and revise your paper in LaTeX                   | [polemic-oss](https://github.com/dwarsbit/polemic-oss)   |
| [Cursive](https://scholarkit.app/cursive)   | Turn your notes into talks, tutorials and sites                 | [cursive-oss](https://github.com/dwarsbit/cursive-oss)   |
| [Waypoint](https://scholarkit.app/waypoint) | Plan your courses, keep up and know what to review              | [waypoint-oss](https://github.com/dwarsbit/waypoint-oss) |
| [Primer](https://scholarkit.app/primer)     | Practice for your exams and keep what you learn on cards        | [primer-oss](https://github.com/dwarsbit/primer-oss)     |
| [Rapport](https://scholarkit.app/rapport)   | Turn an interview recording into a checked transcript           | [rapport-oss](https://github.com/dwarsbit/rapport-oss)   |
| [Automata](https://scholarkit.app/automata) | Build and test automata, parse with grammars and draw L-systems | [automata-oss](https://github.com/dwarsbit/automata-oss) |
| [Figure](https://scholarkit.app/figure)     | Draw diagrams for your paper, slides and notes                  | [figure-oss](https://github.com/dwarsbit/figure-oss)     |
| [Logic](https://scholarkit.app/logic)       | Make truth tables and write proofs that are checked as you go   | [logic-oss](https://github.com/dwarsbit/logic-oss)       |

## Develop

Molecule is a React app in `src/`, on the engine in `packages/molecule` and the
screens in `packages/molecule-editor`, which Cursive and Polemic use too.
Drawings stay in the browser's local storage. Signing in, saving to a project
and finding less common names go through Scholarkit's server. Everything else
works without it.

This repository mirrors Molecule's folder in the Scholarkit monorepo, where
it is developed, and is updated with every change there. Pull requests are
welcome here: an accepted one is applied in Scholarkit and comes back with
the next update. [CONTRIBUTING.md](CONTRIBUTING.md) says how.

### Requirements

- Node.js 26 or later and pnpm

### Run

```bash
pnpm install
pnpm dev          # at http://localhost:1540
```

It passes `/api` on to a Scholarkit server at `http://localhost:4000`, or the
one in `MOLECULE_SERVER`.

### Check

CI runs the same checks on every change.

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

### Build

```bash
pnpm build        # the browser app, into dist-web
```

### More

- `packages/molecule`: the engine: drawings, facts, checks, mechanisms and
  exports ([README](packages/molecule/README.md))
- `packages/molecule-editor`: the screens
  ([README](packages/molecule-editor/README.md))
- `packages/plots`: the writers of SVG and PDF, which Chart and Formula use too
  ([README](packages/plots/README.md))
- `packages/small-app`: what our small apps share, such as the kept documents
  and links ([README](packages/small-app/README.md))
- `src/App.tsx`: the open drawing with everything around it
- `src/lib/projects.ts`: saving to a project and opening from one
- `src/components/ExportDialog.tsx`: a drawing as a file
- `docker/web`: the image of the browser build, which Scholarkit's
  **Molecule web image** workflow pushes to
  `ghcr.io/dwarsbit/scholarkit-molecule-web`
- [Releasing](docs/releasing.md): how a version is tagged and published
- [Content style](CONTENT.md): the rules for all public text, from the
  Polemic design system. Change them there first.
- [Interface languages](packages/i18n/README.md): every message goes
  through `t()`; `pnpm i18n` updates the catalog in `src/locales`

Structures are read, laid out and compared with
[OpenChemLib](https://github.com/cheminfo/openchemlib-js) (BSD-3-Clause).

## License

[GPL-3.0](LICENSE)
