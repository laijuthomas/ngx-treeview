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

This library reached Angular 22 as of 2026-12 (upgraded from 16; see the `feature-angular-22-upgrade` branch, unmerged). Use the `angular-upgrade` skill (`.claude/skills/angular-upgrade/SKILL.md`) for every future major-version bump — it encodes the one-major-at-a-time workflow via `ng update`, what to rebuild/retest in this specific repo, and known pitfalls (the `application` builder migration's library-project builder bug, the `lodash` CommonJS allowance in `angular.json`).

## Testing

Both projects' unit tests run on Vitest (migrated from Karma/Jasmine; see the `feature-migrate-vitest` branch, unmerged). Use the `angular-vitest-testing` skill (`.claude/skills/angular-vitest-testing/SKILL.md`) when writing or fixing specs — it covers the library-project Vitest wiring, a real Vitest 5 typing hazard around custom matchers, and jsdom quirks (`innerText`, `SVGElement.click()`) this repo's specs have hit.

## Coding and commit conventions

- `best-practices.md` — TypeScript/Angular/accessibility rules. Describes the **target state** for
  this codebase after the still-unstarted standalone-components/signals/`inject()` migration —
  current NgModule-based code is not in violation just by predating that migration. (The control-flow
  syntax, `@if`/`@for`/`@switch`, is already done — that part was a mandatory, automatic Angular 21
  migration, not an intentional start of this broader effort.)
- `git-conventions.md` — commit message format (Conventional Commits) and branch naming
  (`<type>-<description>`, e.g. `feature-angular-22-upgrade`). Applies to new work; existing history
  predates it and isn't retroactively flagged.
