'use strict';

// See licorsy/.github's docs/org-governance-adoption.md for the policy this
// file enforces mechanically.
//
// This config declares DATA, never logic. If you need a check that doesn't
// exist, it belongs in the engine (licorsy/docs-governance), not here —
// otherwise the engine ends up forked-by-config and duplication sneaks back
// in through the side door.

// Every rule accepts a `why` field, printed when it fails. Fill it with the
// REAL defect that motivated the rule. A rule with no real defect shouldn't
// exist.

module.exports = {
  engine: '^1',

  rules: {
    frontmatter: {
      // This repository's governed corpus is exactly two files: AGENTS.md and
      // CLAUDE.md, both listed in root_files below. README.md is deliberately
      // NOT part of this corpus: it is the rendered repository landing page,
      // and GitHub renders frontmatter there as a visible table. It is an
      // org-wide exception (see the exceptions register in licorsy/.github's
      // docs/org-governance-adoption.md) and carries no frontmatter, so it
      // declares no id either.
      //
      // No scope_dirs: the prose this plugin ships (standard/, skills/) is
      // plugin content with its own frontmatter shape (SKILL.md name and
      // description), checked by plugin-load-check, not the org document
      // schema. The governed corpus is the two scaffolded instruction files.
      scope_dirs: [],
      root_files: ['AGENTS.md', 'CLAUDE.md'],
      exclude_prefixes: [],
      id_only_sources: [],
      // The full org schema, matching the corpus this file governs. AGENTS.md
      // and CLAUDE.md are both scaffolded carrying all eight fields, so
      // requiring them costs nothing and catches a scaffold that arrives
      // stripped.
      required: ['title', 'doc_type', 'description', 'status', 'version', 'created', 'updated', 'language'],
      status_enum: ['draft', 'active', 'deprecated', 'archived'],
      doc_type_enum: [
        'instruction', 'manual', 'prompt', 'template', 'tool-catalog',
        'governance', 'adr', 'status-artifact', 'product-doc', 'spec-kit-artifact',
      ],
      date_fields: ['created', 'updated'],
      why: 'the schema is what makes the corpus machine-enumerable org-wide; a '
        + 'repository small enough to skip it is exactly where the exception '
        + 'starts spreading',
    },

    'internal-links': {
      // prunes by directory NAME, at any depth
      exclude_dir_names: ['.git', 'node_modules', '.vscode', 'local-notes'],
      skip_link_patterns: [],
      why: 'README.md, ROUTING and the skills link to each other; a broken '
        + 'link sends an agent that follows it to nothing, which it reports as '
        + 'a missing rule rather than a broken path',
    },

    'changelog-retention': {
      // Same corpus as `frontmatter`. No document here keeps a body changelog
      // today, so the rule is a no-op — declared anyway so it applies the
      // moment one does, which is the only time the cap matters.
      scope_dirs: [],
      root_files: ['AGENTS.md', 'CLAUDE.md'],
      exclude_prefixes: [],
      exclude_files: [],
      marker: 'Changelog:',
      max_entries: 3,
      why: 'unbounded in-body changelogs push the real history out of reach; the '
        + 'newest three belong in the file, the rest belongs to `git log --follow`',
    },

    'version-bump': {
      // AGENTS.md and CLAUDE.md both carry `version:`, so editing either
      // without bumping is a detectable defect rather than a matter of
      // memory.
      enabled: true,
    },

    // ---- Phase 2+ content rules ----
    // standard/ROUTING.md owns which model does which job; the skills and
    // scripts/ask.sh repeat the ids, and they were synced by hand
    // (licorsy/model-governance#4). Update ROUTING first, then these entries.
    facts: {
      shadow: false,
      scope_dirs: [],
      entries: [
        {
          id: 'gemini-review-model',
          value: 'gemini-4-argon-high',
          why: 'the Gemini model id is repeated in ROUTING, both skills and the '
            + 'script that calls it; a change made in one place leaves the others '
            + 'naming a model nobody routes to',
          required_in: [
            { file: 'standard/ROUTING.md', pattern: /gemini-4-argon-high/ },
            { file: 'skills/second-opinion/SKILL.md', pattern: /gemini-4-argon-high/ },
            { file: 'skills/cross-research/SKILL.md', pattern: /gemini-4-argon-high/ },
            { file: 'scripts/ask.sh', pattern: /gemini-4-argon-high/ },
          ],
        },
        {
          id: 'gpt-oss-model',
          value: 'gpt-oss-120b-medium',
          why: 'the GPT-OSS voice is named in ROUTING and in cross-research; the '
            + 'two have to agree on which model gives the GPT-family answer',
          required_in: [
            { file: 'standard/ROUTING.md', pattern: /gpt-oss-120b-medium/ },
            { file: 'skills/cross-research/SKILL.md', pattern: /gpt-oss-120b-medium/ },
          ],
        },
      ],
    },
  },
};
