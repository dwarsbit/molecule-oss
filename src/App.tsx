import { signInPage } from "@scholarkit/account-menu/addresses";
import { isEmpty, newDrawing, type Drawing } from "@scholarkit/molecule";
import { askLookup, MoleculeView } from "@scholarkit/molecule-editor";
import { messageOf } from "@scholarkit/editor/components/Dialog";
import { ServerError } from "@scholarkit/editor/lib/account";
import { t } from "@scholarkit/i18n";
import { OpenWork, useAccount, type AccountState } from "@scholarkit/project-files";
import { historyKey, isSaveKey, toast, Toaster } from "@scholarkit/small-app";
import { useEffect, useEffectEvent, useState } from "react";
import { ExportDialog } from "./components/ExportDialog";
import { Header } from "./components/Header";
import { LinkDialog } from "./components/LinkDialog";
import { Saving } from "./components/Saving";
import { Start } from "./components/Start";
import { named, openMolecule } from "./lib/files";
import { openWork, server } from "./lib/projects";
import {
  add,
  change,
  keepNow,
  openLinked,
  redo,
  startSaving,
  undo,
  useShelf,
} from "./lib/shelf";

const openLink = () => {
  if (!openLinked())
    toast({ text: t("This link is incomplete. Ask for it again, or copy all of it.") });
};

const lookup = askLookup();

let addressed = false;
/** Opens the drawing a project's page or item leads to: `?project=<id>&file=<path>`. */
async function openAddressed() {
  const url = new URL(window.location.href);
  const project = url.searchParams.get("project");
  const file = url.searchParams.get("file");
  if (addressed || !project || !file) return;
  addressed = true;
  try {
    openWork(await server.openWork("molecule", project, file));
  } catch (error) {
    if (error instanceof ServerError && error.status === 401)
      return window.location.assign(signInPage(url.href));
    toast({ text: messageOf(error) });
  }
  window.history.replaceState(null, "", url.pathname);
}

export function App() {
  const { docs, open } = useShelf();
  const drawing = docs.find(({ id }) => id === open);
  const session = useAccount(server);
  const [opening, setOpening] = useState(false);
  const ask = () => setOpening(true);
  // An empty canvas to start on. The first thing on it makes it a drawing of its own.
  const [draft, setDraft] = useState(() => newDrawing());
  const [used, setUsed] = useState(false);
  if (used && !drawing) {
    setDraft(newDrawing());
    setUsed(false);
  }
  const shown = drawing ?? draft;

  useEffect(() => {
    openLink();
    void openAddressed();
    window.addEventListener("hashchange", openLink);
    const stop = startSaving(() =>
      toast({
        text: t("This browser couldn’t keep your work. Export it before you leave."),
      }),
    );
    return () => {
      window.removeEventListener("hashchange", openLink);
      stop();
    };
  }, []);

  const title = drawing && !isEmpty(drawing) ? named(drawing) : null;
  useEffect(() => {
    document.title = title ? `${title} | Molecule` : "Molecule";
  }, [title]);

  const id = drawing?.id;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // A field that someone is typing in has a history of its own.
      if ((event.target as Element | null)?.closest("input, textarea")) return;
      const what = historyKey(event, true);
      if (!what || id === undefined || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      (what === "undo" ? undo : redo)(id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [id]);

  return (
    <div
      className="app sk-app"
      // A file dropped anywhere opens.
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes("Files")) event.preventDefault();
      }}
      onDrop={(event) => {
        const files = [...event.dataTransfer.files];
        // On the canvas, it goes beside what is there.
        if (!files.length || event.isDefaultPrevented()) return;
        event.preventDefault();
        void (async () => {
          for (const file of files) await openMolecule(file);
        })();
      }}
    >
      <Around drawings={docs} drawing={drawing} session={session} onOpen={ask} />
      {/* One view, before and after the first change: someone draws on, on the same canvas. */}
      <MoleculeView
        key={shown.id}
        drawing={shown}
        onChange={
          drawing
            ? change
            : (next) => {
                setUsed(true);
                add(next);
              }
        }
        onProblem={(text) => toast({ text })}
        lookup={lookup}
        start={<Start drawings={docs} account={session.account} onOpen={ask} />}
      />
      {opening && (
        <OpenWork
          server={server}
          kind="molecule"
          onOpen={openWork}
          onClose={() => setOpening(false)}
        />
      )}
      <Toaster />
    </div>
  );
}

const nothingYet = () => t("There is no molecule yet. Draw one first.");
const wantsSave = () => new URLSearchParams(window.location.search).has("save");

/** The header, and the dialogs it opens. */
function Around({
  drawings,
  drawing,
  session,
  onOpen,
}: {
  drawings: readonly Drawing[];
  drawing: Drawing | undefined;
  session: AccountState;
  onOpen: () => void;
}) {
  const [dialog, setDialog] = useState<"export" | "link" | null>(null);
  // Someone who signed in to save comes back to go on with that.
  const [saving, setSaving] = useState<{ elsewhere: boolean } | null>(() =>
    drawing && wantsSave() ? { elsewhere: false } : null,
  );
  useEffect(() => {
    if (wantsSave()) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  const save = (elsewhere: boolean) => {
    if (!drawing) return;
    if (isEmpty(drawing)) return toast({ text: nothingYet() });
    // Signing in leaves the page.
    keepNow();
    setSaving({ elsewhere });
  };
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (!isSaveKey(event)) return;
    // Never the browser's own dialog, which saves the page.
    event.preventDefault();
    if (!document.querySelector("dialog[open]")) save(false);
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKey(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  return (
    <>
      <Header
        drawings={drawings}
        drawing={drawing}
        onSave={save}
        onOpen={onOpen}
        onExport={() =>
          drawing && isEmpty(drawing)
            ? toast({ text: nothingYet() })
            : setDialog("export")
        }
        onLink={() => setDialog("link")}
        {...session}
      />
      {drawing && dialog === "export" && (
        <ExportDialog
          drawing={drawing}
          onSave={() => {
            setDialog(null);
            save(false);
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {drawing && dialog === "link" && (
        <LinkDialog drawing={drawing} onClose={() => setDialog(null)} />
      )}
      {drawing && saving && (
        <Saving
          drawing={drawing}
          account={session.account}
          elsewhere={saving.elsewhere}
          onExport={() => {
            setSaving(null);
            setDialog("export");
          }}
          onClose={() => setSaving(null)}
        />
      )}
    </>
  );
}
