import {
  keptOf,
  lostIn,
  pageOf,
  toCode,
  toMolfile,
  toPdf,
  toSvg,
  altOf,
  type Drawing,
} from "@scholarkit/molecule";
import { handedOf } from "@scholarkit/molecule/chemistry";
import { Segments, smilesOf, StylePick } from "@scholarkit/molecule-editor";
import { BUTTON, Dialog, PRIMARY_BUTTON } from "@scholarkit/editor/components/Dialog";
import { formatNumber, t } from "@scholarkit/i18n";
import { rich } from "@scholarkit/i18n/react";
import { download, fileName, pngOf, toast } from "@scholarkit/small-app";
import { useMemo, useState } from "react";
import { named } from "@/lib/files";
import { PREAMBLE } from "@/lib/projects";
import { change } from "@/lib/shelf";

type Kind = "pdf" | "svg" | "png" | "tex" | "mol" | "smi";

/** What stays the same in every language. */
const KINDS: Array<{ value: Kind; name: string }> = [
  { value: "pdf", name: "PDF" },
  { value: "svg", name: "SVG" },
  { value: "png", name: "PNG" },
  { value: "tex", name: "LaTeX" },
  { value: "mol", name: "Molfile" },
  { value: "smi", name: "SMILES" },
];
const kindName = (kind: Kind) => KINDS.find(({ value }) => value === kind)!.name;

const DPI = [300, 600];
const millimeters = (pixels: number) =>
  formatNumber((pixels / 96) * 25.4, { maximumFractionDigits: 0 });

export function ExportDialog({
  drawing,
  onSave,
  onClose,
}: {
  drawing: Drawing;
  onSave: () => void;
  onClose: () => void;
}) {
  const [kind, setKind] = useState<Kind>("pdf");
  const [keep, setKeep] = useState(true);
  const [dpi, setDpi] = useState(300);
  const own = useMemo(() => {
    const handed = handedOf(drawing);
    const page = pageOf(drawing, handed);
    const alt = altOf(drawing);
    return {
      handed,
      page,
      alt,
      src: `data:image/svg+xml,${encodeURIComponent(toSvg(page, alt))}`,
    };
  }, [drawing]);
  const { handed, page, alt, src } = own;
  const file = fileName(named(drawing), "molecule");
  const kept = keep ? keptOf(drawing) : undefined;
  const picture = kind === "pdf" || kind === "svg" || kind === "png" || kind === "tex";
  const chemistry = kind === "mol" || kind === "smi";
  const smiles = useMemo(
    () => (kind === "smi" ? smilesOf(drawing) : null),
    [kind, drawing],
  );
  const code =
    kind === "tex"
      ? toCode(drawing, handed, named(drawing))
      : kind === "smi"
        ? smiles
        : null;
  const cannot =
    (chemistry && !drawing.atoms.length) || (kind === "smi" && smiles === null);
  const lost = kind === "pdf" ? lostIn(page) : [];
  const dropped = kind === "mol" && drawing.arrows.length + drawing.notes.length > 0;

  const save = async () => {
    switch (kind) {
      case "pdf":
        return download(
          `${file}.pdf`,
          toPdf(page, kept) as BlobPart,
          "application/pdf",
        );
      case "svg":
        return download(
          // The second ending says that Molecule opens it.
          `${file}${kept ? ".molecule" : ""}.svg`,
          toSvg(page, alt, kept),
          "image/svg+xml",
        );
      case "png":
        return download(
          `${file}.png`,
          await pngOf(toSvg(page, alt), page, dpi),
          "image/png",
        );
      case "tex":
        return download(`${file}.tex`, code!, "application/x-tex");
      case "mol":
        return download(
          `${file}.mol`,
          toMolfile(drawing, named(drawing)),
          "chemical/x-mdl-molfile",
        );
      case "smi":
        return download(`${file}.smi`, `${smiles}\n`, "chemical/x-daylight-smiles");
    }
  };
  const copy = () =>
    code &&
    void navigator.clipboard.writeText(code).then(
      () => toast({ text: kind === "smi" ? t("Copied") : t("Copied the code") }),
      () =>
        toast({
          text: t("Your browser didn’t allow copying. Export the file instead."),
        }),
    );

  return (
    <Dialog title={t("Export")} onClose={onClose} className="export molecule-export">
      <div className="molecule-export-body">
        <figure>
          <div className="molecule-paper">
            <img src={src} alt={alt} />
          </div>
          <figcaption>
            {t("{width} by {height} mm on paper", {
              width: millimeters(page.width),
              height: millimeters(page.height),
            })}
          </figcaption>
        </figure>
        <div className="molecule-export-what">
          <Segments label={t("File")} value={kind} options={KINDS} onChange={setKind} />
          {picture && (
            <>
              <StylePick drawing={drawing} onChange={change} />
              {drawing.look.style === "acs" && (
                <p>
                  {t("ACS style: bonds are 14.4 points long and letters 10 points.")}
                </p>
              )}
            </>
          )}
          {kind === "png" && (
            <Segments
              label={t("Dots per inch")}
              value={String(dpi)}
              options={DPI.map((one) => ({ value: String(one), name: String(one) }))}
              onChange={(one) => setDpi(Number(one))}
            />
          )}
          {(kind === "pdf" || kind === "svg") && (
            <label className="molecule-keep">
              <input
                type="checkbox"
                checked={keep}
                onChange={(event) => setKeep(event.target.checked)}
              />
              <span>
                <b>{t("Keep the drawing in the file")}</b>
                <small>
                  {t("You can open the file in Molecule again and change it.")}
                </small>
              </span>
            </label>
          )}
          {lost.length > 0 && (
            <p>
              {t(
                "Our PDF files can’t show {letters}. Export an SVG or PNG to keep them.",
                { letters: lost.slice(0, 8).join(" ") },
              )}
            </p>
          )}
          {kind === "tex" && (
            <p>
              {rich(
                "The molecule is drawn in the letters of your paper. Add this to your preamble: <0>{code}</0>",
                [(text) => <code className="select-text">{text}</code>],
                { code: PREAMBLE },
              )}
            </p>
          )}
          {kind === "png" && (
            <p>{t("For Word and slides. A PNG can’t be opened in Molecule again.")}</p>
          )}
          {kind === "mol" && (
            <p>
              {t(
                "For other chemistry programs, such as ChemDraw. It keeps the drawing as it is.",
              )}
            </p>
          )}
          {kind === "smi" &&
            (smiles ? (
              <p>
                {t("The structure as one line of text, for databases and programs.")}
                <code className="select-text">{smiles}</code>
              </p>
            ) : (
              <p>{t("SMILES can’t hold this drawing. Export a Molfile instead.")}</p>
            ))}
          {dropped && <p>{t("Arrows and words are left out of this file.")}</p>}
          <div className="molecule-export-actions">
            <button
              type="button"
              className={BUTTON}
              onClick={kind === "tex" || kind === "smi" ? copy : onSave}
              disabled={cannot}
            >
              {kind === "tex"
                ? t("Copy code")
                : kind === "smi"
                  ? t("Copy")
                  : t("Save to a project")}
            </button>
            <button
              type="button"
              className={PRIMARY_BUTTON}
              disabled={cannot}
              onClick={() =>
                void save().catch(() =>
                  toast({
                    text: t("The picture couldn’t be made. Try a PDF or an SVG."),
                  }),
                )
              }
            >
              {t("Export {kind}", { kind: kindName(kind) })}
            </button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
