import { drawingIn, texOf } from "@scholarkit/molecule";
import { handedOf } from "@scholarkit/molecule/chemistry";
import { fromSmiles } from "@scholarkit/molecule-editor";
import type { WorkApp } from "@scholarkit/project-files";
import { expect, it } from "vitest";
import { workOf } from "./projects";

const alanine = () => fromSmiles("C[C@H](N)C(=O)O", "Alanine")!;
const filesOf = async (app: WorkApp) =>
  (await workOf(alanine()).files(app)).map((file) => ({
    ending: file.ending,
    text: "text" in file ? file.text : new TextDecoder().decode(file.bytes),
  }));

it("saves a picture that opens again for a page", async () => {
  const [picture, ...more] = await filesOf("cursive");
  expect(more).toEqual([]);
  expect(picture.ending).toBe(".molecule.svg");
  expect(drawingIn(picture.text)?.atoms).toHaveLength(6);
});

it("saves code that opens again for a paper, and knows it", async () => {
  const [code] = await filesOf("polemic");
  expect(code.ending).toBe(".tex");
  expect(code.text).toMatch(/^% Made in Molecule: Alanine\n/);
  const again = drawingIn(code.text)!;
  expect(code.text).toContain(texOf(again, { handed: handedOf(again) }));
});

it("writes a figure with the drawing's name in it", () => {
  const { code, preamble } = workOf({ ...alanine(), name: "50% & up" }).figure(
    "figures/up",
  );
  expect(code).toContain("\\input{figures/up}");
  expect(code).toContain("\\caption{50\\% \\& up}");
  expect(code).toContain("\\label{fig:up}");
  expect(preamble).toBe("\\usepackage{chemfig}");
});
