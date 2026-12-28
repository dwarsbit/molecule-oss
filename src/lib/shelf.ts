import { fromLink, readDrawing, type Drawing } from "@scholarkit/molecule";
import { readPartPlace, type PartPlace } from "@scholarkit/project-files";
import { createShelf } from "@scholarkit/small-app";

/** The open drawings, kept in this browser, with the place of those that are in a project. */
export const shelf = createShelf<Drawing, PartPlace>({
  storageKey: "molecule.documents",
  read: readKept,
  fromLink,
  readPlace: readPartPlace,
});

/** `readDrawing` gives what comes from outside an id of its own; these keep theirs. */
function readKept(value: unknown): Drawing | null {
  const drawing = readDrawing(value);
  const { id } = (value ?? {}) as { id?: unknown };
  return drawing && typeof id === "string" && id ? { ...drawing, id } : drawing;
}

export const {
  useShelf,
  shelfNow,
  startSaving,
  keepNow,
  home,
  isChanged,
  setHome,
  show,
  add,
  close,
  change,
  canUndo,
  canRedo,
  undo,
  redo,
  openLinked,
} = shelf;
