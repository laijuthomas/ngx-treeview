# ngx-treeview

Angular workspace publishing `@laijuthomas/ngx-treeview` (npm) — an Angular treeview component with checkbox support. The root app under `src/app` is a demo app showcasing the library (treeview, dropdown-treeview-select, i18n, and example consumers: room, city, book, product).

## Structure

- `projects/angular-treeview` — the library. Has its own `package.json` with `peerDependencies` on `@angular/common`/`@angular/core` — keep these in sync with the root Angular version.
- `src/app` — demo app, also the manual regression suite for the library (no automated e2e).
- `dist/angular-treeview` — build output that gets published to npm (`npm run build:lib` then `npm run publish`).

## Release/versioning conventions

- Library version in `projects/angular-treeview/package.json` is independent from the root `package.json` version (root is `private: true`, not published).
- A new Angular major as a peer dependency is at least a minor (often major) bump for the library's own semver, since it changes what the library can be installed alongside.

## Angular upgrades

This library is on Angular 16 as of 2026-12, with a planned path to Angular 22. Use the `angular-upgrade` skill (`.claude/skills/angular-upgrade/SKILL.md`) for every major-version bump — it encodes the one-major-at-a-time workflow via `ng update`, what to rebuild/retest in this specific repo, and known pitfalls (legacy `browser`/`dev-server` builders pending migration to the `application` builder, the `lodash` CommonJS allowance in `angular.json`, NgModule-based demo app not being standalone).

## Coding and commit conventions

- `best-practices.md` — TypeScript/Angular/accessibility rules. Describes the **target state** for
  this codebase post-upgrade (standalone components, signals, native control flow, etc.) — current
  v16 NgModule-based code is not in violation just by predating these rules.
- `git-conventions.md` — commit message format (Conventional Commits) and branch naming
  (`<type>-<description>`, e.g. `feature-angular-22-upgrade`). Applies to new work; existing history
  predates it and isn't retroactively flagged.
