# Model routing standard

The single owner of "which model does which job" across Licorsy repositories.
Other documents point here; they do not restate it. Read on demand: this file
is **not** injected into sessions.

## Why route at all

Two reasons, in this order:

1. **A different model family catches different mistakes.** A reviewer from the
   same family as the author shares its blind spots, and a fresh context only
   removes some of them.
2. **Credits are separate pools.** Work that does not need the executing Claude
   session can run on quota that is already paid for elsewhere.

## The table

| Job | Goes to | Why |
|---|---|---|
| Executing the task, writing files, reconciling answers, verifying findings | the current Claude session | it holds the context and does the writing |
| Cross-model research: one answer per family | `agy` `gemini-4-neon-high` · `codex` `default` | two outside families answering independently, Gemini and GPT; Codex has live web search. `copilot` `auto` is a third voice for GitHub work, and its family is whatever its `model that answered:` line records (R1) |
| Second opinion on a diff, spec or plan | `agy` `gemini-4-neon-high` (default) · `codex` `default` or `copilot` `auto` (optional second voice) | a family other than the author's |
| Cheap triage, a quick factual check | `agy` `gemini-4-hydrogen-low` | seconds, not minutes |
| Claude credits exhausted | `agy` `claude-opus-5-5-*` / `claude-sonnet-5-5-*` | the same family on another quota. **This is a fallback, not a second opinion** |
| Summarizing a long source (a document, transcript or log too long to read whole in the session) | `agy` `gemini-4-hydrogen-low` · `agy` `gemini-4-neon-high` when the summary feeds a decision | the source never enters the Claude context; only the summary does, and it comes back with an anchor per claim (R6) |
| First draft of prose (a post, a README section, an explanation for a reader) | `agy` `gemini-4-neon-high` | the bulk of the words is written on other quota; the Claude session checks every fact and edits the text (R6) |
| Long-form web research (Deep Research in a browser UI) | done by hand, exported as a file into the same folder | no CLI path, so it enters as input to the reconciliation |

Model ids come from `agy models` and change with the catalog. When an id here
stops working, run `agy models`, update this table **and** the commands that
repeat the ids in `skills/cross-research/SKILL.md` and
`skills/second-opinion/SKILL.md`, in `scripts/ask.sh` (header example) and in
the `facts` entries of `.docgov.config.js`, then bump the plugin version.

No `agy` id gives a GPT-family voice since 2026-12-10 (`agy models` stopped
listing GPT-OSS), and Copilot auto-routing cannot be pinned to a family. The
GPT voice is the Codex CLI (ChatGPT login), which prints the model that
answered in its stderr header (R1). `default` means the model set in
`~/.codex/config.toml`.

## Claude tiers

The table above routes work between families; this one routes it between tiers
inside Claude Code.

| Job | Tier | How |
|---|---|---|
| The session itself | Sonnet, with Opus as advisor | `model` and `advisorModel` in user settings |
| Planning, strategy, a final review | Opus as session model | only when chosen explicitly (`/model opus`) |
| Subagents that locate, read or triage and return what they found | Haiku | `model: haiku` |
| Subagents that compare sources and give a verdict (reviewers, auditors, verifiers) | Sonnet | `model: sonnet` |
| Subagents that write code or long prose | Sonnet | `model: sonnet`, with self-contained instructions: a subagent starts cold and re-reads files, so delegation pays off only for large, bounded tasks |
| Long sessions | auto-compaction | `autoCompactWindow` 400000 in user settings ([docs](https://code.claude.com/docs/en/model-config)) |

The tie-breaker between Haiku and Sonnet is the output, not the tools: returning
what was found is Haiku; judging it is Sonnet. A read-only plugin subagent that
compares and reports a verdict therefore pins `model: sonnet`.
Pinning `opus` needs a recorded reason, such as a comparison run in which Sonnet
missed a finding.

## Rules

- **R1. The record decides the family, not the request.** Every answer written
  by `scripts/ask.sh` carries a `model that answered:` line. A review counts as
  "a different model" only if that line names a non-Claude model. Copilot on an
  auto-routing plan picks the model itself, so its line is the only evidence.
- **R2. No client or patient data leaves the machine.** Only questions and
  non-sensitive content go to Google, GitHub or OpenAI. `ask.sh` enforces a local
  deny-pattern list, and blocks the call if the list does not exist. A blocked
  call is answered by asking the human, never by editing the list to get past it.
- **R3. Run from a neutral directory.** The CLIs load instruction files
  (`AGENTS.md` and similar) from their working directory. `ask.sh` always runs
  them from an empty temp directory. Never call them by hand from inside a
  client repository.
- **R4. Claude verifies before anything is accepted.** A finding or claim from
  another model is input, not output. It reaches the human only after the
  Claude session checked it against the source (code, docs, primary reference).
- **R5. State the cost.** Each Copilot prompt spends one premium request;
  `ask.sh` records the count. Each `agy` call spends Google quota. Each
  `codex` call spends ChatGPT plan quota. A skill that
  fans out to three models says so before it runs.

- **R6. Summaries and drafts come back anchored.** A summary prompt numbers
  the source lines (`nl -ba`) and asks for an anchor `[L<start>-<end>]` after
  every claim. A draft prompt asks for the same anchor on every fact taken from
  the material it was given. Before anything is used, the Claude session opens
  each anchor and checks the claim against it (R4); a claim with no anchor, or
  one the anchor does not support, is dropped. A source over the 100 000-byte
  cap is split at headings, one call per part, and the parts are joined by the
  Claude session. A draft written in the owner's own voice (a post, a personal
  message) is starting material: the owner rewrites it, and it is never sent as
  the model wrote it.

## Known limits (verified 2026-11-05)

- `agy --mode plan` is read-only. Without the "answer directly" preamble that
  `ask.sh` adds, it may answer with a plan artifact instead of text.
- Copilot plans that include only auto-routing reject every `--model <name>`
  with "not available". Asking the model to name itself returns "Auto", so that
  answer is no evidence; only the JSON event stream says which model answered.
- One prompt is capped at 100 000 bytes (Linux limits a single argv string to
  128 KiB). Larger material must be split or summarized first.
