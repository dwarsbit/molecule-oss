import {
  drawingIn,
  escapeTex,
  texOf,
  toCode,
  type Drawing,
} from "@scholarkit/molecule";
import { handedOf } from "@scholarkit/molecule/chemistry";
import { moleculeFiles } from "@scholarkit/molecule-editor";
import {
  openOnShelf,
  ProjectFilesServer,
  type OpenedWork,
  type SaveAnswer,
  type Work,
} from "@scholarkit/project-files";
import { toast } from "@scholarkit/small-app";
import { named } from "./files";
import { setHome, shelf } from "./shelf";

/** Projects are on the Scholarkit server. Only someone who signs in uses it. */
export const server = new ProjectFilesServer();

/** What the code of a drawing needs in the preamble of a paper. */
export const PREAMBLE = "\\usepackage{chemfig}";

/** A drawing as `SaveWork` takes it: a picture for a page or an item, code for a paper. */
export const workOf = (drawing: Drawing): Work => ({
  kind: "molecule",
  appName: "Molecule",
  name: named(drawing),
  files: async (app) =>
    app === "polemic"
      ? [{ ending: ".tex", text: toCode(drawing, handedOf(drawing), named(drawing)) }]
      : [
          {
            ending: ".molecule.svg",
            bytes: new TextEncoder().encode(moleculeFiles(drawing).svg),
            type: "image/svg+xml",
          },
        ],
  figure: (stem) => ({
    code: figureOf(named(drawing), stem),
    preamble: PREAMBLE,
  }),
});

const figureOf = (name: string, stem: string): string =>
  [
    "\\begin{figure}[htbp]",
    "  \\centering",
    `  \\input{${stem}}`,
    `  \\caption{${escapeTex(name)}}`,
    `  \\label{fig:${stem.slice(stem.lastIndexOf("/") + 1)}}`,
    "\\end{figure}",
  ].join("\n");

/** Keeps where a drawing was saved, so the next save goes to the same file. */
export const saved = (drawing: Drawing, { project, path, version }: SaveAnswer) =>
  setHome(drawing, { project, path, version, part: "" });

/** Shows a drawing from a project, in its own tab. */
export function openWork(work: OpenedWork) {
  const say = openOnShelf(shelf, work, drawingIn(work.text), {
    appName: "Molecule",
    partIn: () => "",
    codes: (drawing) => [texOf(drawing, { handed: handedOf(drawing) })],
  });
  if (say) toast({ text: say });
}
