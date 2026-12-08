# Git Conventions

This file serves two jobs:

- **Writing** a commit message or branch name — follow these rules exactly.
  Do not fall back to a generic convention; the branch rules in particular
  differ from the common defaults (hyphen separator, `bugfix` not `fix`).
- **Reviewing** existing commits — the "do NOT flag" notes mark things that are
  acceptable and must not be reported as violations.

## Commit Message Format

Each commit message consists of a header, an optional body, and an optional footer.

```
<type>(<scope>): <subject>
<BLANK LINE>
<body>
<BLANK LINE>
<footer>
```

- The **header** is mandatory. The **scope** is optional.
- No line may exceed **100 characters**.
- Merge commits (`Merge branch '...'`) must be ignored — do NOT flag them.

---

## Type

Must be one of:

| Type | When to use |
|------|-------------|
| `feat` | A new feature |
| `fix` | A bug fix |
| `docs` | Documentation only changes |
| `style` | Whitespace, formatting, missing semicolons — no logic change |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `perf` | A code change that improves performance |
| `test` | Adding or correcting tests |
| `chore` | Changes to the build process or tooling |
| `build` | Changes affecting the build system or external dependencies |
| `ci` | Changes to CI configuration files and scripts |
| `revert` | Reverts a previous commit |

---

## Scope

- Written in parentheses after the type: `feat(checkout): ...`
- Should reflect the module, component, page, or directory affected by the change.
- Infer valid scopes from the file paths changed in the diff (e.g. files under `pages/checkout/` suggest scope `checkout`; files under `shared-module/services/` suggest scope `shared` or the service name).
- Flag a scope only if it is clearly unrelated to any of the changed file paths — do not flag if there is a reasonable match.
- Scope is optional — do NOT flag a commit for missing scope.

---

## Subject

- Short description of the change.
- Use the **imperative, present tense**: "add" not "added" or "adds".
- **Do not capitalise** the first letter.
- **No dot (.)** at the end.

---

## Body (optional)

- Separated from the header by a blank line.
- Use imperative, present tense.
- Explain the motivation for the change and contrast with previous behaviour.

---

## Footer (optional)

- Separated from the body (or header if no body) by a blank line.
- Reference issues: `Closes #123`, `Fixes #456`.
- Breaking changes must start with `BREAKING CHANGE:` followed by a space or two newlines.
- Do **not** add a `Co-Authored-By` trailer (or any other attribution trailer),
  including for work done with an AI agent. Do NOT flag its absence in review.

---

## Revert commits

- Header must begin with `revert: ` followed by the header of the reverted commit.
- Body must contain: `This reverts commit <hash>.`

---

## Branch Naming

Branch names must follow this pattern:

```
<type>-<description>
```

- Type must be one of: `feature`, `bugfix`, `hotfix`
- Separator between type and description is a **hyphen** (`-`), not a slash (`/`)
- Description must be **lowercase** and **hyphen-separated**
- No spaces, no underscores, no uppercase letters
- Description is a short kebab-case description (this repo has no issue tracker, so no ticket IDs)
- `develop` and `master` are reserved branch names — do NOT flag them

**Valid examples:**
- `feature-add-cookie-policy-page`
- `bugfix-checkout-billing-address`
- `hotfix-payment-api-timeout`
- `feature-angular-22-upgrade`
- `bugfix-treeview-indeterminate-state`

**Invalid examples:**
- `feature/add-cookie-policy` — slash separator instead of hyphen
- `Feature-AddCookiePolicy` — uppercase letters
- `fix-checkout` — `fix` is not a valid type prefix (use `bugfix`)
- `feature_add_cookie` — underscores instead of hyphens
- `my-branch` — missing type prefix

**Note on existing history:** this repo's commit log predates these conventions (plain-English
subjects, no scopes, no branch-naming convention in use). Apply these rules to new work going
forward; don't rewrite or flag old history.
