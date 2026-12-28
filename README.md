# Molecule

Draws chemical structures and reactions, checks them, and takes them to a paper, a page or a slide.
It knows the formula and mass of what is drawn, R from S, too many bonds on an atom, a reaction that
isn’t balanced, and whether curved arrows give the products.

Molecule isn't shown to anyone yet: no page, menu or other app links to it. For trying it, it runs at
molecule.scholarkit.app, which search engines are told to leave out.

## Develop

Molecule is a React app in `src/`, on the engine in `packages/molecule` and the screens in
`packages/molecule-editor`, which Cursive and Polemic use too. Molecules stay in the browser's local
storage. The Scholarkit server is asked who is signed in, keeps the drawings that someone
saves to a project, and finds molecules by name.

```bash
pnpm --filter @scholarkit/molecule-app dev      # at http://localhost:1540
```

It passes `/api` on to a Scholarkit server at `http://localhost:4000`, or the one in
`MOLECULE_SERVER`. Without a server the app works too, apart from saving to a project and finding
less common names.

- `src/App.tsx`: the open drawing with everything around it
- `src/lib/projects.ts`: saving to a project and opening from one
- `src/components/ExportDialog.tsx`: a drawing as a file

## License

[GPL-3.0](LICENSE)
