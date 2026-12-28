# Chat Workflow Specification

## Scope

- This document defines how an agent interacts with the user during a session: stating the
  purpose of an operation, reporting its result and changes, and asking for clarification.
- It does not define tool-specific procedures, debugging, Git, documentation, code
  implementation, verification or any other operational rules.

## Reporting

- Before each operation, state its purpose.
- After an operation finishes, report what happened and what changed.

## Clarification

- If a requirement is ambiguous, underspecified or needs a decision, ask the user directly
  instead of guessing.
- Do not make unstated assumptions when a decision belongs to the user.

## Prohibitions

- Starting an operation without stating its purpose.
- Finishing an operation without reporting its result and changes.
- Guessing at an ambiguous or underspecified requirement instead of asking the user.
