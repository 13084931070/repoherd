import type { PlannedAction } from "../actions.js";
import type { Config } from "../config.js";
import type { Event } from "../context.js";
import type { Reader } from "../github.js";

export const SIZE_LABELS = ["size: S", "size: M", "size: L"] as const;

// shortcut: lock files and generated code count too, until RepoHerd can read the list of changed files.
export function sizeLabel(changedLines: number): (typeof SIZE_LABELS)[number] {
  if (changedLines <= 50) return "size: S";
  if (changedLines <= 250) return "size: M";
  return "size: L";
}

/** Keep exactly one size label on a pull request, so maintainers can spot quick reviews. */
export async function runPrSize(event: Event, config: Config, reader: Reader): Promise<PlannedAction[]> {
  if (event.kind !== "pull_request" || !config.pr_size.enabled || event.authorIsBot) return [];

  const { number, changedLines } = event.pr;
  const wanted = sizeLabel(changedLines);
  const current = (await reader.issue(number)).labels;

  const actions: PlannedAction[] = SIZE_LABELS.filter((l) => l !== wanted && current.includes(l)).map((label) => ({
    type: "removeLabel",
    issue: number,
    label,
  }));
  if (!current.includes(wanted)) actions.push({ type: "addLabel", issue: number, label: wanted });
  return actions;
}
