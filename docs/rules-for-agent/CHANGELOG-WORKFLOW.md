# Changelog Specification

## Scope

- This document defines the structure, entries, release cutting and comparison links of the
  changelog.
- It does not define version number syntax or increments, Git branch or tag workflows, or
  which project files must be updated together.

## Structure

`CHANGELOG.md` lives in the repository root and follows
[Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/).

The file starts with a short header and an always-present `## [Unreleased]` section:

```markdown
# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]
```

- `## [Unreleased]` is always the top section, even when it is empty.
- Released versions are ordered newest first.
- Category headings are fixed and appear in this order:
  `### Added`, `### Changed`, `### Deprecated`, `### Removed`, `### Fixed`, `### Security`.
- Omit a category when it has no entries; do not leave empty headings.
- Released headings use the ISO date: `## [VERSION] - YYYY-MM-DD`.

## Entries

- Each entry starts with an imperative verb and describes the observable behaviour, not the
  internal implementation.
- Prefix the affected module in bold when it helps scanning, for example
  `- **build**: enable warnings for the main target`.
- Reference issues or pull requests when useful, for example `([#12](...))` or `Refs: #12`.
- Record user-visible changes only. Pure refactors, formatting, CI and dependency bumps without
  observable impact are omitted.
- Commit types map to categories as follows:

| Commit type / change | Category |
| --- | --- |
| `feat` | `Added` |
| `fix` | `Fixed` |
| `perf` or another behaviour change | `Changed` |
| Deprecated functionality | `Deprecated` |
| Removed functionality | `Removed` |
| Security fix | `Security` |
| `revert` | The category matching its effect |

## Cutting a release

When preparing a release:

- Keep all new entries under `## [Unreleased]` until the changes are merged into the
  mainline.
- Do not rename `## [Unreleased]` to a released version heading before that merge.
- Perform the release section cut in the merge commit that integrates the release into the
  mainline:
  1. Rename `## [Unreleased]` to `## [VERSION] - YYYY-MM-DD`, using the actual release date.
  2. Add a new empty `## [Unreleased]` section at the top.
  3. Do not modify, reorder or delete any older released section.

Once a release is published, its section is immutable. Corrections are recorded in the next
release under the appropriate category.

## Comparison links

Comparison links are added only after a remote exists. Use the repository's real URL and tag
names without a leading `v` prefix:

```markdown
[Unreleased]: https://example.com/owner/repo/compare/PREVIOUS...HEAD
[VERSION]: https://example.com/owner/repo/compare/PREVIOUS...VERSION
```

- The oldest released version links to its tag instead of a comparison.
- Never write placeholder domains, local paths or broken links.

## Prohibitions

- Editing, reordering or deleting an already released changelog section.
- Renaming `## [Unreleased]` before the changes are merged into the mainline.
- Creating an additional commit after the release merge commit to adjust the released
  changelog section.
- Releasing content that is still left under `## [Unreleased]`.
- Leaving empty category headings.
- Mixing unrelated code changes into a release changelog update.
- Using placeholder, local or broken comparison links.
- Using a leading `v` prefix in comparison link tags.
