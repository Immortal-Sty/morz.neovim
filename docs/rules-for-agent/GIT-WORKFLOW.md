# Git Workflow Specification

## Scope

- This document defines authorization of Git operations, branch management, merging, default
  branch, release and tagging rules, and the invocation, parameter values and commit scoping
  of the repository commit script.
- It does not define the final commit message text produced by the commit script, and it does
  not define version number syntax or changelog structure.

## Operation authorization

- Unless the user explicitly requests a Git operation, only read-only Git commands (for
  example inspecting status, diffs, logs, refs or tags) may be run.
- Operations that modify the working tree, index, commits, branches, tags, remotes or
  repository configuration require an explicit user request.
- Once the user explicitly requests a state-changing action (for example "start committing"
  or "commit these changes"), the Git operations needed to carry out that request are
  permitted.
- Do not treat a general request to modify files as authorization for state-changing Git
  operations.

## Default branch

- The repository default branch must be `master`.
- Once a remote exists, keep the server side in sync with `git remote set-head origin -a` and
  point the hosting platform's default branch at `master`.

## Branch management

### Long-lived branches

| Branch | Role | Allowed operations |
| --- | --- | --- |
| `master` | Release branch (default branch, `HEAD` points at it) | Accepts only `--no-ff` merges from `release/*` and `fix/*`; release metadata changes are included in the release merge commit, which carries the release tag. **Direct commits are forbidden** |
| `dev` | Integration branch, the baseline for daily work | Receives `--no-ff` merges from `feat/*` and `fix/*`; low-risk docs/chore commits may land here directly |

Every commit on `master` must be releasable; `dev` reflects the latest state of the next
version.

### Short-lived branches

| Branch | Cut from | Merges into | Naming |
| --- | --- | --- | --- |
| `feat/*` | `dev` | `dev` (`--no-ff`) | `feat/log-filter` |
| `release/x.y.z` | `dev` | `master` (`--no-ff`, tagged) plus back into `dev` | `release/0.2.0` |
| `fix/x.y.z` | `master` | `master` (`--no-ff`, tagged) plus back into `dev` | `fix/0.1.1` |

Where the model is relaxed: documentation, build scripts and dependency bumps may be committed
straight to `dev` without a `feat/*` branch. Large or cross-cutting changes and breaking
changes **must** go through `feat/*` so they can be reviewed and reverted.

### Naming and lifecycle

- Branch names are lowercase, words joined with `-`, with no spaces or non-ASCII characters.
- Short-lived branches are deleted (locally and remotely) as soon as they are merged, so that
  `git branch -a` only shows the long-lived branches.
- `master` and `dev` are never force-pushed once published; short-lived branches may be
  rebased freely.

### Merging

- Always merge with `git merge --no-ff` so that feature and release boundaries stay visible in
  `git log --graph`.
- Never rebase already-published commits on a long-lived branch, and never `cherry-pick` an
  already-merged commit onto one.

## Release procedure

Release branches must keep all release version metadata unchanged. Version and release
metadata changes are made only in the release merge commit on `master`.

```bash
# 1. Cut a release branch from dev without changing release metadata.
git switch dev
git switch -c release/x.y.z

# 2. Start a no-commit merge into master and prepare the release merge commit.
git switch master
git merge --no-ff --no-commit release/x.y.z

# Update release metadata in the merge working tree on master, then create the merge commit
# with the repository commit script.
git add <release-metadata-files>
./docs/rules-for-agent/scripts/git-commit.sh --type chore --scope release --description "Release x.y.z"

# 3. Tag the release merge commit with the version number (no leading v).
git tag -a x.y.z -m "x.y.z"

# 4. Merge back into dev and drop the release branch.
git switch dev
git merge --no-ff --no-commit master
./docs/rules-for-agent/scripts/git-commit.sh --type chore --scope release --description "Merge x.y.z release back into dev"
git branch -d release/x.y.z

# 5. Push once a remote exists.
git push origin master dev --follow-tags
```

- Release tags must use the version number without a leading `v` prefix, for example `1.2.3`
  and not `v1.2.3`.
- The release branch, `dev`, and feature branches must not modify version or release metadata
  files before the merge into `master`.
- The release merge commit on `master` is the only place where release metadata changes are
  committed.
- If release metadata needs correction before tagging, amend the same release merge commit
  through the repository commit script using `--amend` rather than creating another commit.
- The annotated release tag must point at the release merge commit on `master`.
- `fix/*` follows the same steps but starts from `master` and must be merged back into `dev`
  as well.
- Only release-related files may change on a release branch; if a functional change turns out
  to be needed, go back to `dev` and cut the release branch again.
- Release merge commits use `--type chore --scope release`; the back-merge commit uses the
  same type and scope.

## Commit script

All rules in this section govern how the repository commit script is invoked and what values
its parameters receive. They do not define or constrain the final Git commit message text
produced by the script; the script itself constructs that text.

### Invocation

- Create every commit through the repository commit script
  `docs/rules-for-agent/scripts/git-commit.sh`.
- Run the script with Git Bash on Windows and directly on other systems that support shell
  scripts.
- Do not call `git commit` or `git commit --amend` directly.
- If the script is missing, abort the commit and inform the user that the commit cannot be
  performed because the commit script is missing.

```bash
./docs/rules-for-agent/scripts/git-commit.sh --type feat --scope gui --description "Add feature"
```

### Parameters

- `--type <type>` (required): must be one of the following values and used within its scope:

  | Type | Scope of use |
  | --- | --- |
  | `feat` | New functionality or observable behavior |
  | `fix` | Bug fixes |
  | `docs` | Documentation and rule descriptions |
  | `style` | Formatting or style changes that do not affect behavior |
  | `refactor` | Code restructuring that does not change behavior |
  | `perf` | Performance improvements |
  | `test` | Test-related changes |
  | `build` | Build system or dependency changes |
  | `ci` | Continuous integration configuration |
  | `chore` | Routine maintenance |
  | `revert` | Reverting a previous change |

- `--description <text>` (required):
  - written in English by default; project-level instructions may specify another language,
    in which case the project-level instructions take precedence;
  - expresses a single purpose and does not combine unrelated changes using "and", "also" or
    "as well as";
  - uses concise action wording without tense changes and has no trailing period.
- `--scope <scope>` (optional): a module or directory name from the project itself, for
  example `build`, `docs`, `test`, `release` or `changelog`; it must not contain whitespace or
  parentheses.
- `--breaking` (optional switch): marks the commit as an incompatible change.
- `--amend` (optional switch): modifies the current commit instead of creating a new commit.

### Commit granularity

- One commit operation represents one independent, reviewable and revertible logical change.
- Split the work into multiple commits when a change mixes:
  - behavior or feature changes with an unrelated refactor;
  - multiple independent requirements;
  - a feature with an unrelated bug fix;
  - formatting or renaming with behavior changes;
  - changes that require words such as "and", "also" or "as well as"
    to describe unrelated purposes.
- Each commit should keep the project buildable and understandable on its own when possible.
- Split commits in dependency order so later commits build on changes already committed.
- Stage only the files or hunks required for the current logical change.
- One commit does one thing. Split independent features, fixes and refactors into separate
  commits; pure formatting changes go into their own `style` commit instead of being mixed
  with logic.

### Pre-commit split review

Before every commit, perform the following review loop:

1. Evaluate whether the pending change can be split further and whether a further split is
   necessary.
2. Decide from that evaluation whether the change should be split further.
3. If no further split is needed, commit the change directly.
4. If a further split is needed, split the change into commits first, then return to step 1
   for each resulting change and repeat until no further split is needed.

## Prohibitions

- Committing to `master` directly (including docs, formatting and dependency bumps).
- Changing release metadata on a source branch before merging into `master`.
- Creating an additional commit after the release merge commit to adjust release metadata
  before tagging.
- Force-pushing `master` or `dev` once published.
- Rewriting, moving or deleting a published release tag.
- Using a leading `v` prefix in a release tag name.
- Committing build output or other generated artifacts.
- Staging blindly with `git commit -a` or `git add .`; stage explicit paths and review
  `git status`.
- Passing a commit script parameter that violates the parameter rules in this document.
- Calling `git commit` or `git commit --amend` directly instead of using the repository commit
  script.

## Checklists

Before committing:

1. `git status --short` lists exactly the intended files, with no build output.
2. The staged diff has been reviewed and contains one logical change only.
3. Any feature, fix, refactor or formatting change is split into its own commit.
4. The commit is created or amended through the repository commit script with valid parameter
   values.
5. `--description` describes a single purpose without combining unrelated changes using
   "and" or "also".

Before releasing:

6. `git log --oneline --graph --all --decorate` matches the branching model above.
7. Source branches keep version and release metadata unchanged before merging to `master`.
8. The release metadata changes are included in the release merge commit on `master`.
9. The annotated release tag points at the release merge commit on `master`, and the tag name
   has no leading `v`.
10. The release has been merged back into `dev`, short-lived branches are deleted, and
    `git branch -a` shows only the long-lived branches.
