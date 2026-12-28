// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { App } from "./App";
import { shelfNow } from "./lib/shelf";

let root: Root;
let page: HTMLElement;

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  vi.stubGlobal("fetch", () =>
    Promise.resolve(Response.json({ error: "x" }, { status: 401 })),
  );
  page = document.createElement("div");
  document.body.append(page);
  root = createRoot(page);
  // happy-dom has no popovers.
  Object.assign(HTMLElement.prototype, { showPopover() {}, hidePopover() {} });
  act(() => root.render(<App />));
  // The drawing of the test before is still open.
  act(() => page.querySelector<HTMLElement>(".bar-home")?.click());
});
afterEach(() => {
  act(() => root.unmount());
  page.remove();
  vi.unstubAllGlobals();
});

const drawing = () => {
  const { docs, open } = shelfNow();
  return docs.find(({ id }) => id === open);
};
const example = (n: number) =>
  act(() => page.querySelectorAll<HTMLElement>(".mol-examples button")[n].click());
const press = (key: string, more: KeyboardEventInit = {}) =>
  act(() => {
    page
      .querySelector(".mol-stage")!
      .dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...more }),
      );
  });

it("opens an example as a drawing of its own each time", () => {
  const before = shelfNow().docs.length;
  example(0);
  const { id } = drawing()!;
  expect(page.querySelector(".mol-side")!.textContent).toContain("194.19");
  act(() => page.querySelector<HTMLElement>(".bar-home")!.click());
  example(0);
  expect(drawing()!.id).not.toBe(id);
  expect(shelfNow().docs).toHaveLength(before + 2);
}, 30_000); // The first drawing loads the chemistry: slow on a busy CI runner.

it("deletes with the keyboard, and undoes it", () => {
  example(3);
  const { length } = drawing()!.atoms;
  press("Tab");
  press("Delete");
  expect(drawing()!.atoms).toHaveLength(length - 1);
  press("z", { ctrlKey: true });
  expect(drawing()!.atoms).toHaveLength(length);
});

it("says what a link holds before it is copied", () => {
  example(1);
  act(() => page.querySelector<HTMLElement>(".bar-link")!.click());
  expect(document.querySelector("dialog")!.textContent).toContain("names and amounts");
});

it("shows what each kind of file is for", () => {
  example(1);
  act(() => page.querySelector<HTMLElement>(".bar .is-primary")!.click());
  const dialog = document.querySelector("dialog")!;
  const kind = (name: string) =>
    act(() =>
      [...dialog.querySelectorAll<HTMLElement>(".mol-segments button")]
        .find(({ textContent }) => textContent === name)!
        .click(),
    );
  expect(dialog.textContent).toContain("14.4 points");
  kind("LaTeX");
  expect(dialog.textContent).toContain("\\usepackage{chemfig}");
  kind("SMILES");
  expect(dialog.textContent).toContain("[C@");
});
