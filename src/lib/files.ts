import type { Drawing } from "@scholarkit/molecule";
import { FILES, nameOf, readFile } from "@scholarkit/molecule-editor";
import { t } from "@scholarkit/i18n";
import { pickFile, toast } from "@scholarkit/small-app";
import { add } from "./shelf";

/** Asks for a file and opens it. */
export async function openFile() {
  const file = await pickFile(FILES);
  if (file) await openMolecule(file);
}

/** Opens a file as a drawing of its own. */
export async function openMolecule(file: File) {
  let drawing: Drawing | null;
  try {
    drawing = await readFile(file);
  } catch {
    // The file is gone, or its disk is.
    return toast({
      text: t("“{name}” can’t be read. Check that it is still there.", {
        name: file.name,
      }),
    });
  }
  if (!drawing)
    return toast({ text: t("There is no molecule in {name}.", { name: file.name }) });
  add(drawing);
}

export const named = (drawing: Drawing): string => nameOf(drawing);
