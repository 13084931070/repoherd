import * as core from "@actions/core";
import * as github from "@actions/github";
import { execute } from "./actions.js";
import { parseConfig } from "./config.js";
import { toEvent } from "./context.js";
import { runChecks } from "./features/checks.js";
import { runClaims } from "./features/claims.js";
import { runPrSize } from "./features/pr-size.js";
import { OctokitGitHub } from "./github.js";

async function main(): Promise<void> {
  const token = core.getInput("github-token", { required: true });
  const configPath = core.getInput("config-path") || ".github/repoherd.yml";

  const event = toEvent(github.context);
  if (event.kind === "unsupported") {
    core.info(`repoherd: nothing to do for ${event.name}.`);
    return;
  }

  const gh = new OctokitGitHub(github.getOctokit(token), event.owner, event.repo);
  // Always the default branch: a pull request must never change the rules it is judged by.
  const config = parseConfig(await gh.readFile(configPath, event.defaultBranch));
  core.info(`repoherd: mode=${config.mode}, event=${event.kind}`);
  if (config.mode === "off") return;

  const actions = [
    ...(await runClaims(event, config, gh)),
    ...(await runChecks(event, config, gh)),
    ...(await runPrSize(event, config, gh)),
  ];

  await execute(actions, config.mode, gh, async (lines) => {
    lines.forEach((l) => core.info(l));
    await core.summary
      .addHeading(config.mode === "shadow" ? "RepoHerd (shadow mode: nothing was changed)" : "RepoHerd")
      .addList(lines)
      .write();
  });
}

main().catch((e) => core.setFailed(e instanceof Error ? e.message : String(e)));
