# Version Specification

## Scope

- This specification covers version number syntax and how the numeric components are
  incremented.
- It does not define where version numbers are stored, how release metadata is committed,
  Git tag naming, changelog rules, or which files must be updated together.

## Format

- A version number consists of exactly three dot-separated numeric components: `MAJOR.MINOR.PATCH`.
- Each component is a non-negative integer written in decimal without leading zeros, except for `0` itself.
- Pre-release suffixes (for example `-alpha`, `-beta`, `-rc`) are not allowed.
- Build metadata suffixes (for example `+build`) are not allowed.
- A leading `v` prefix is not allowed; write `1.2.3`, not `v1.2.3`.
- Version values contain no whitespace.

## Increment rules

- Increment `MAJOR` for incompatible changes, then reset `MINOR` and `PATCH` to `0`.
- Increment `MINOR` for backward-compatible new functionality, then reset `PATCH` to `0`.
- Increment `PATCH` for backward-compatible fixes.
- Every released version number must be strictly greater than all previously released version numbers.

## Prohibitions

- Using a format other than exactly three numeric components.
- Using pre-release suffixes or build metadata.
- Using a `v` prefix.
- Using leading zeros in numeric components.
- Reusing a version number after it has been released.
