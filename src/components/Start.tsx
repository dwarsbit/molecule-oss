import type { Drawing } from "@scholarkit/molecule";
import type { Account } from "@scholarkit/editor/lib/account";
import { t } from "@scholarkit/i18n";
import { FolderOpen, Hexagon, X } from "lucide-react";
import { named, openFile } from "@/lib/files";
import { show } from "@/lib/shelf";
import { closeMolecule } from "./Header";

/** What is on the start page under the examples. */
export function Start({
  drawings,
  account,
  onOpen,
}: {
  drawings: readonly Drawing[];
  account: Account | null | undefined;
  /** Asks for a drawing in a project. */
  onOpen: () => void;
}) {
  return (
    <>
      {drawings.length > 0 && (
        <>
          <h3>{t("Your drawings")}</h3>
          <div className="start-own-list">
            {drawings.map((drawing) => (
              <span key={drawing.id} className="start-own">
                <button type="button" onClick={() => show(drawing.id)}>
                  <Hexagon aria-hidden />
                  <span>{named(drawing)}</span>
                </button>
                <button
                  type="button"
                  className="start-close"
                  aria-label={t("Close “{name}”", { name: named(drawing) })}
                  title={t("Close")}
                  onClick={() => {
                    closeMolecule(drawing);
                    show(null);
                  }}
                >
                  <X aria-hidden />
                </button>
              </span>
            ))}
          </div>
        </>
      )}
      <p className="start-more">
        <button
          type="button"
          className="mol-button is-quiet"
          onClick={() => void openFile()}
        >
          <FolderOpen aria-hidden />
          {t("Open a file…")}
        </button>
        {account && (
          <button type="button" className="mol-button is-quiet" onClick={onOpen}>
            <FolderOpen aria-hidden />
            {t("Open from a project…")}
          </button>
        )}
      </p>
    </>
  );
}
