# Documentation Rules

## Scope

- This document defines content organization and consistency rules for the documentation in
  this repository: single source of truth, bilingual READMEs, the documentation index,
  official documentation links, and rule document locations.
- It does not define repository file structure or allowlisting, rule document writing
  conventions, code implementation, or development and verification procedures.

## Single source of truth

- Current implementation and design decisions belong in `docs/ARCHITECTURE.md`.
- History and released or unreleased changes belong in `CHANGELOG.md`.
- User-facing behaviour and limits belong in `README.md` and `README_zh.md`.
- Do not duplicate the same explanation across files; link to the owning document instead.

## Bilingual READMEs

- `README.md` (English) and `README_zh.md` (Chinese) must describe the same thing: same
  sections in the same order, same defaults, commands, limits and links.
- A change to either file must land in the other one in the same commit; never let the
  Chinese copy drift, lag behind, or become a summary.
- Both files must start with the language switch `[English](README.md) | [中文](README_zh.md)`.
- Both files must state the minimum host version that ships `ctx.tools` and whether the
  plugin is publicly listed in the market.

## Documentation index

- `docs/README.md` is the only entry point for descriptive repository documentation.
- Every Markdown file under `docs/` outside the rule document directories must be linked from
  `docs/README.md`.
- Adding a descriptive document without indexing it is forbidden.

## Rule documents

- All rule documents must be located only under `docs/rules-for-agent/` or
  `docs/rules-for-project/`.
- `AGENTS.md` is the repository agent entry and holds the project overview, repository
  layout rules and the rule document index; it is not a rule document for the purpose of
  the rule document location constraint.

## Official Morz documentation

- Official Morz documentation is linked, never copied into this repository.
- Do not add a Morz documentation mirror such as `docs/morz/`.

## No design or plan archive

- There is no `docs/design/` and no `docs/plans/`.
- Current behaviour lives in `docs/ARCHITECTURE.md`; history lives in `CHANGELOG.md`.
- Delete stale notes instead of keeping a second changelog or plan archive.

## Prohibitions

- Duplicating the same explanation across multiple documents instead of linking.
- Letting `README.md` and `README_zh.md` diverge in sections, order, defaults, commands,
  limits or links.
- Changing one README without changing the other in the same commit.
- Leaving a descriptive document under `docs/` unlinked from `docs/README.md`.
- Placing rule documents outside `docs/rules-for-agent/` and `docs/rules-for-project/`.
- Copying official Morz documentation into this repository.
- Keeping design or plan archives under `docs/`.
