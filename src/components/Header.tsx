import { AppSwitcher } from "@scholarkit/account-menu";
import { newId, type Drawing } from "@scholarkit/molecule";
import { t } from "@scholarkit/i18n";
import { showMenu, type MenuItem } from "@scholarkit/menu";
import { Avatar, SavedIn, type AccountState } from "@scholarkit/project-files";
import { useTheme } from "@scholarkit/settings";
import { IconButton, MOD, SHIFT_MOD, toast } from "@scholarkit/small-app";
import {
  ChevronDown,
  Download,
  Ellipsis,
  Link,
  Plus,
  Redo2,
  Save,
  Undo2,
} from "lucide-react";
import { useState } from "react";
import { named, openFile } from "@/lib/files";
import { server } from "@/lib/projects";
import {
  add,
  canRedo,
  canUndo,
  change,
  close,
  home,
  isChanged,
  redo,
  show,
  undo,
} from "@/lib/shelf";
import { theme } from "@/lib/theme";
import { Logo } from "./Logo";

/** The same in every language. */
const NAME = "Molecule";

const SCHOLARKIT = "https://scholarkit.app/?ref=molecule";

export function closeMolecule(drawing: Drawing) {
  const back = close(drawing.id);
  toast({
    text: t("Closed “{name}”", { name: named(drawing) }),
    action: { label: t("Undo"), run: back },
  });
}

export function Header({
  drawings,
  drawing,
  onSave,
  onOpen,
  onExport,
  onLink,
  account,
  signOut,
}: AccountState & {
  drawings: readonly Drawing[];
  drawing: Drawing | undefined;
  /** With true to a new place, though it has one already. */
  onSave: (elsewhere: boolean) => void;
  onOpen: () => void;
  onExport: () => void;
  onLink: () => void;
}) {
  const chosen = useTheme(theme);
  const [renaming, setRenaming] = useState(false);
  const place = drawing && home(drawing.id);
  const menu: MenuItem[] = [
    { label: t("Open a file…"), onSelect: () => void openFile() },
    ...(account ? [{ label: t("Open from a project…"), onSelect: onOpen }] : []),
    ...(place
      ? [{ label: t("Save to another project…"), onSelect: () => onSave(true) }]
      : []),
    "separator",
    {
      label: t("Theme"),
      items: (
        [
          ["light", t("Light")],
          ["dark", t("Dark")],
          ["system", t("Same as system")],
        ] as const
      ).map(([choice, label]) => ({
        label,
        checked: chosen === choice,
        onSelect: () => theme.set(choice),
      })),
    },
    "separator",
    {
      label: t("Go to Scholarkit"),
      onSelect: () => void window.open(SCHOLARKIT, "_blank", "noopener"),
    },
  ];
  const work = (own: Drawing): MenuItem[] => [
    ...drawings.map((one) => ({
      label: named(one),
      checked: one.id === own.id,
      onSelect: () => show(one.id),
    })),
    "separator",
    { label: t("New drawing"), onSelect: () => show(null) },
    { label: t("Rename"), onSelect: () => setRenaming(true) },
    {
      label: t("Duplicate"),
      onSelect: () =>
        add({ ...own, id: newId(), name: t("{name}, copy", { name: named(own) }) }),
    },
    {
      label: t("Close “{name}”", { name: named(own) }),
      onSelect: () => closeMolecule(own),
    },
  ];
  const below = (
    event: React.MouseEvent<HTMLElement>,
    entries: MenuItem[],
    end = false,
  ) => {
    const { left, right, bottom } = event.currentTarget.getBoundingClientRect();
    showMenu({ x: end ? right : left, y: bottom + 4, end, entries });
  };

  return (
    <header className="bar">
      <AppSwitcher app="molecule" place="header">
        <Logo />
      </AppSwitcher>
      <button
        type="button"
        className="bar-home"
        title={t("All your work")}
        onClick={() => show(null)}
      >
        <span className="bar-name">{NAME}</span>
      </button>
      {drawing && (
        <>
          <span className="bar-slash" aria-hidden>
            /
          </span>
          {renaming ? (
            <span className="bar-title" data-value={drawing.name || named(drawing)}>
              <input
                aria-label={t("Name of the drawing")}
                value={drawing.name}
                placeholder={named(drawing)}
                autoFocus
                onFocus={(event) => event.target.select()}
                onChange={(event) =>
                  change({ ...drawing, name: event.target.value }, "name")
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === "Escape")
                    setRenaming(false);
                }}
                onBlur={() => setRenaming(false)}
              />
            </span>
          ) : (
            <button
              type="button"
              className="bar-switch"
              aria-haspopup="menu"
              onClick={(event) => below(event, work(drawing))}
              onDoubleClick={() => setRenaming(true)}
            >
              <span>{named(drawing)}</span>
              <ChevronDown aria-hidden />
            </button>
          )}
          <button
            type="button"
            className="button is-quiet bar-new"
            onClick={(event) => {
              show(null);
              event.currentTarget.blur();
            }}
          >
            <Plus aria-hidden />
            <span>{t("New")}</span>
          </button>
          {place && <SavedIn place={place} changed={isChanged(drawing)} />}
        </>
      )}
      <span className="flex-1" />
      {drawing && (
        <>
          <span className="bar-history">
            <IconButton
              label={t("Undo")}
              shortcut={`${MOD}Z`}
              disabled={!canUndo(drawing.id)}
              onClick={() => undo(drawing.id)}
            >
              <Undo2 aria-hidden />
            </IconButton>
            <IconButton
              label={t("Redo")}
              shortcut={`${SHIFT_MOD}Z`}
              disabled={!canRedo(drawing.id)}
              onClick={() => redo(drawing.id)}
            >
              <Redo2 aria-hidden />
            </IconButton>
          </span>
          <button
            type="button"
            className="button is-icon bar-link"
            onClick={onLink}
            aria-label={t("Copy link")}
            title={t("Copy link")}
          >
            <Link aria-hidden />
          </button>
          <button
            type="button"
            className="button is-icon"
            onClick={() => onSave(false)}
            aria-label={t("Save to a project")}
            title={t("Save to a project ({key})", { key: `${MOD}S` })}
          >
            <Save aria-hidden />
          </button>
          <button
            type="button"
            className="button is-primary is-icon"
            onClick={onExport}
            aria-label={t("Export")}
            title={t("Export")}
          >
            <Download aria-hidden />
          </button>
        </>
      )}
      <IconButton label={t("More")} onClick={(event) => below(event, menu, true)}>
        <Ellipsis aria-hidden />
      </IconButton>
      <Avatar server={server} account={account} signOut={signOut} />
    </header>
  );
}
