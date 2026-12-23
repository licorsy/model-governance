# model-governance

The single owner of **model routing** across Licorsy repositories: which model
family does which job, and two procedures that use more than one family.

- **`cross-research`** asks one question to Gemini and GPT (Codex), and
  optionally Copilot (auto-routed; its family is the one its answer records), saves each answer to a file, and writes one
  reconciliation: consensus, divergences, single-source claims, and what to
  check at the source.
- **`second-opinion`** sends a diff, spec or plan to a reviewer from another
  family, then verifies every finding against the source before any of them is
  accepted.

The routing table and its rules live in [`standard/ROUTING.md`](standard/ROUTING.md).
Other repositories point there instead of restating it. Nothing here is
injected at SessionStart: the skills load when they are invoked, and the
standard is read on demand.

## Requirements

| Tool | Used for | Check |
|---|---|---|
| Antigravity CLI (`agy`) | Gemini, and Claude on Google quota | `agy models` lists models |
| Codex CLI (`codex`) | the GPT family, with live web search | `codex login status`; the binary can be the one inside the VS Code extension `openai.chatgpt` |
| GitHub Copilot CLI (`copilot`) | an auto-routed voice through Copilot; the family is recorded per answer | `copilot login` done |

`scripts/check-clis.sh` verifies all three without spending a model request, and
fails loudly when any is missing or signed out.

## Install

```bash
claude plugin marketplace add licorsy/model-governance
claude plugin install model-governance@model-governance
```

Then create the local deny list. **Every call is blocked until this file
exists**:

```bash
mkdir -p ~/.config/model-governance
$EDITOR ~/.config/model-governance/deny-patterns
```

One extended regular expression per line, matched case-insensitively against
every prompt; `#` starts a comment. Put in it whatever must never leave your
machine: client and private-repository names, patient or customer data markers,
internal hostnames. The list stays on your machine and is never committed here.
A file holding only comments is accepted: it records that you made the decision.

## How a call is protected

`scripts/ask.sh` is the only path the skills use to reach another model. In
order, it:

1. blocks the prompt if it matches the deny list, or if the list is missing;
2. runs the CLI from a fresh empty temp directory, because the CLIs load
   `AGENTS.md` and similar files from where they run;
3. keeps the call read-only (`agy --mode plan`; Copilot with no allowed tools
   and its built-in MCP servers disabled; Codex in a read-only sandbox with an
   ephemeral session);
4. writes the answer with a header recording the model that **actually**
   answered, which is what decides whether a review came from another family.

## Repository shape

What this repository shares with the other governance plugins: the
`git-governance` scaffold (`AGENTS.md`, `CLAUDE.md`, `.pre-commit-config.yaml`,
`.github/workflows/pr-checks.yml` with the promotion guard, the docs-governance
check and `ci-security`, `.github/dependabot.yml`, `.claude/settings.json`), a
`.docgov.config.js`, and third-party actions pinned by commit SHA.

What is lighter, on purpose:

- **No `staging`.** Work merges into `develop`; `main` receives promotions from
  `develop` directly, and the promotion guard accepts nothing else. A
  plugin with one maintainer and a manifest check gains little from a second
  pre-release hop.
- **No floating `v1` tag and no `release-integrity`.** Consumers install the
  plugin from its marketplace by name, not through a `@v1` reference, so there
  is no tag contract to keep in step with `main`. `vX.Y.Z` tags still mark
  releases.
- **`plugin-load-check.yml`** validates the manifests and the plugin's own
  content on every push and pull request.

## License

MIT. See [LICENSE](LICENSE).
