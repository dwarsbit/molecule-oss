import type { Drawing } from "@scholarkit/molecule";
import type { Account } from "@scholarkit/editor/lib/account";
import { t } from "@scholarkit/i18n";
import { addressOf, APP_NAMES, SaveWork } from "@scholarkit/project-files";
import { toast } from "@scholarkit/small-app";
import { useState } from "react";
import { saved, server, workOf } from "@/lib/projects";
import { home } from "@/lib/shelf";

/** The app's address, with Save to go on with after signing in. */
const backToSave = () => `${window.location.origin}${window.location.pathname}?save=1`;

/** Saves a drawing to a project; `elsewhere` for a new file, though it has a place already. */
export function Saving({
  drawing,
  account,
  elsewhere,
  onExport,
  onClose,
}: {
  drawing: Drawing;
  account: Account | null | undefined;
  elsewhere: boolean;
  onExport: () => void;
  onClose: () => void;
}) {
  // What is saved is the drawing as it was at the click.
  const [own] = useState(drawing);
  const [work] = useState(() => workOf(own));
  const place = elsewhere ? null : (home(own.id) ?? null);
  return (
    <SaveWork
      server={server}
      account={account}
      work={work}
      place={place}
      back={backToSave()}
      onExport={onExport}
      onClose={onClose}
      onSaved={(answer, over) => {
        saved(own, answer);
        const { app, name } = answer.project;
        // The dialog itself goes on with the code for the paper.
        if (app === "polemic" && !over) return;
        toast({
          text: t("Saved in {project}", { project: name }),
          action: {
            label: t("Open {app}", { app: APP_NAMES[app] }),
            run: () => void window.open(addressOf(answer), "_blank", "noopener"),
          },
        });
      }}
      options={null}
    />
  );
}
