#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat >&2 <<'EOF'
Usage: git-commit.sh --type <type> --description <text> [--scope <scope>] [--breaking] [--amend]

Required:
  --type <type>          Commit type (feat, fix, docs, style, refactor, perf, test,
                         build, ci, chore, revert)
  --description <text>   Concise single-purpose description

Optional:
  --scope <scope>        Module or directory name; no whitespace or parentheses
  --breaking             Mark the commit as an incompatible change
  --amend                Amend the current commit instead of creating a new one
EOF
}

fail() {
  printf 'git-commit: %s\n' "$1" >&2
  exit 1
}

type=""
description=""
scope=""
breaking=0
amend=0

while [ "$#" -gt 0 ]; do
  case "$1" in
    --type)
      [ "$#" -ge 2 ] || fail "missing value for --type"
      type="$2"
      shift 2
      ;;
    --description)
      [ "$#" -ge 2 ] || fail "missing value for --description"
      description="$2"
      shift 2
      ;;
    --scope)
      [ "$#" -ge 2 ] || fail "missing value for --scope"
      scope="$2"
      shift 2
      ;;
    --breaking)
      breaking=1
      shift
      ;;
    --amend)
      amend=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      fail "unknown argument: $1"
      ;;
  esac
done

# Preflight checks: run before any side effect.
if ! command -v git >/dev/null 2>&1; then
  fail "git tool not found"
fi

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo_root="$(cd "$script_dir/../../.." && pwd)"
if [ ! -d "$repo_root" ]; then
  fail "repository root not found: $repo_root"
fi

work_tree="$(git -C "$repo_root" rev-parse --is-inside-work-tree 2>/dev/null || true)"
if [ "$work_tree" != "true" ]; then
  fail "not a valid Git work tree: $repo_root"
fi

if [ "$amend" -eq 1 ]; then
  if ! git -C "$repo_root" rev-parse --verify --quiet HEAD >/dev/null 2>&1; then
    fail "there is no current commit to amend"
  fi
fi

case "$type" in
  fix)      emoji="🐛" ;;
  feat)     emoji="✨" ;;
  build)    emoji="🏗️" ;;
  chore)    emoji="🧹" ;;
  docs)     emoji="📚" ;;
  style)    emoji="💄" ;;
  refactor) emoji="⚙️" ;;
  perf)     emoji="⚡️" ;;
  test)     emoji="✅" ;;
  ci)       emoji="👷" ;;
  revert)   emoji="⏪" ;;
  *)
    fail "unsupported commit type: '${type}'. Supported types: fix, feat, build, chore, docs, style, refactor, perf, test, ci, revert"
    ;;
esac

trimmed_description="$(printf '%s' "$description" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//')"
if [ -z "$trimmed_description" ]; then
  fail "commit description must not be empty"
fi

scope_part=""
if [ -n "$scope" ]; then
  case "$scope" in
    *[[:space:]\(\)]*)
      fail "scope must not contain whitespace or parentheses: $scope"
      ;;
  esac
  scope_part="($scope)"
fi

breaking_part=""
if [ "$breaking" -eq 1 ]; then
  breaking_part="!"
fi

subject="$emoji $type$scope_part$breaking_part: $trimmed_description"

commit_args=(commit)
if [ "$amend" -eq 1 ]; then
  commit_args+=(--amend)
fi
commit_args+=(-m "$subject")

cd "$repo_root"
if ! git "${commit_args[@]}"; then
  fail "git commit failed"
fi
