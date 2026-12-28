# Project Rule Documents Specification

## Scope

- This specification covers the organization, independence, scope, language, scripts and
  maintenance of the rule documents stored in `docs/rules-for-project/`.
- It does not apply to rule documents outside `docs/rules-for-project/` and does not define
  the concrete project rules themselves.

## Project specificity

- Every rule document in `docs/rules-for-project/` describes rules specific to this project.
- Project rule documents may contain project names, repository file or directory paths,
  product names, URLs, concrete commands, version values and lists of affected project files.
- Rules that are valid unchanged in other projects belong in `docs/rules-for-agent/`, not in
  `docs/rules-for-project/`.

## Mandatory status

- Every rule document under `docs/rules-for-project/` is a mandatory repository rule and must
  be followed.
- Rule documents are not optional guidance or advisory references.
- Read and follow the applicable rule documents before performing the corresponding
  operations.
- Do not rely on memory as a substitute for re-reading the applicable rule document.
- Do not skip prohibitions, checklists or required procedures in rule documents.
- If an operation conflicts with an applicable rule, stop and confirm instead of ignoring the
  rule on your own.

## Precedence

- When `AGENTS.md` conflicts with a rule document, the rule document takes precedence unless
  `AGENTS.md` or the rule document explicitly states that `AGENTS.md` takes precedence.

## Document independence

- Each rule document describes exactly one independent topic.
- Rule documents must not reference another rule document by file name, path, section or rule.
- Relationships between rule documents, reading requirements and cross-file coordination must
  be described centrally in `AGENTS.md`, not inside rule documents.
- Rule documents must not repeat rules owned by another rule document.
- Each rule document must state its own scope as defined below; content outside that scope
  must not be inferred from the document.

## Scope statement

- Every rule document must start with a `## Scope` section immediately after its title.
- The scope section must state what the document covers and what it does not cover.
- The `Does not cover` part may briefly name easily confused adjacent topics, but must not
  explain them in depth, and must not cite other documents or files as pointers to where
  those topics are governed.
- Rule documents may name the project artifacts that are the subject of their rules; script
  references remain governed by `Script references`.
- Each rule must make clear whether it regulates an operation, a parameter of an operation,
  or an artifact produced by an operation; parameter rules must not be written as rules for
  the produced artifact.
- The scope is stated once in that section and must not be repeated in an introduction or
  elsewhere in the document or in another rule document.

## Script references

- Rule documents may reference executable scripts stored under `docs/rules-for-project/scripts/`.
- A rule document may reference one or more scripts under that folder.
- Each script must be referenced by only one rule document.
- Rule documents must not reference scripts outside `docs/rules-for-project/scripts/`.
- Every script must be a `*.sh` shell script that runs with Git Bash on Windows and with a
  standard shell on other systems.
- Every script must use LF line endings.
- Every script must have executable permission in the Git index so it can run directly on
  Linux and macOS.
- A referenced script is part of the rule document that references it and must remain
  consistent with that rule.

## Script preflight checks

- Every referenced script must validate all required external tools and files at the
  beginning, before performing any action.
- If any required tool or file is missing or unavailable, the script must report a clear
  error and exit with a non-zero status immediately.
- Preflight checks must run before any build, packaging, commit or other side effect.
- Preflight failures must not be ignored, downgraded to warnings, or followed by continued
  execution.

## Automation

- Highly repetitive operations governed by a rule document under `docs/rules-for-project/`
  must be implemented as a script and executed through the script instead of being performed
  manually step by step.
- Scripts used for rule automation must follow the script reference and preflight
  requirements in this document.
- Manual execution of a repetitive rule procedure is only allowed when scripting is not
  feasible, and the exception must be explicitly stated in the rule document.
- Scripts not referenced by any rule document are outside the scope of this requirement.

## Single responsibility

- One topic corresponds to one rule document.
- Before adding a rule, determine whether it belongs to an existing topic; do not mix
  multiple independent topics in one document.
- When a topic becomes large or distinct enough, split it into a separate rule document.
- New rule documents must be registered in `AGENTS.md` as mandatory rules with their reading
  conditions and relationships to the other rule documents.

## Reading and maintenance

- Each rule document must be understandable on its own without reading another rule
  document.
- Re-read the applicable rule document each time before performing the operation it governs.
- Do not introduce references to other rule documents when editing a rule document.
- When adding, removing, renaming or moving a rule document, update the rule document index,
  reading conditions and Repository layout tree in `AGENTS.md` in the same change.
- Update `CHANGELOG.md` in the same change.

## Language

- Rule documents under `docs/rules-for-project/` are written in English.

## Conciseness

- Rule documents must be concise and focused while remaining clear.
- State each requirement once in the most appropriate section instead of repeating it across
  the document.
- Repetition is allowed only when deliberately emphasizing an important requirement or
  prohibition.
- Remove implementation details and examples that do not help explain the rule.

## Prohibitions

- Referencing another rule document from a rule document.
- Describing cross-document relationships inside a rule document instead of `AGENTS.md`.
- Mixing multiple independent topics in one rule document.
- Treating a rule document as optional guidance.
- Skipping a mandatory rule document or relying only on memory.
- Failing to update `AGENTS.md` when adding, removing, renaming or moving a rule document.
- Writing generic, project-agnostic rules in `docs/rules-for-project/` instead of
  `docs/rules-for-agent/`.
- Writing unnecessarily verbose rule documents or repeating the same requirement without
  purpose.
- Repeating a document's scope outside its `## Scope` section or in another rule document.
- Referencing a script outside `docs/rules-for-project/scripts/`.
- Referencing the same script from more than one rule document.
- Referencing a script that is not owned by the rule document.
- Referencing or committing a script that is not a `*.sh` shell script.
- Performing script actions before checking required tools and files.
- Ignoring a preflight failure, only warning about it, or continuing execution after a
  required tool or file is missing.
- Performing a highly repetitive rule operation manually step by step instead of implementing
  and using a script.
- Leaving a repetitive multi-step rule procedure without an executable script when
  automation is feasible.
