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

This library reached Angular 22 as of 2026-12 (upgraded from 16; merged to `master`). Use the `angular-upgrade` skill (`.claude/skills/angular-upgrade/SKILL.md`) for every future major-version bump — it encodes the one-major-at-a-time workflow via `ng update`, what to rebuild/retest in this specific repo, and known pitfalls (the `application` builder migration's library-project builder bug, the `lodash` CommonJS allowance in `angular.json`).

## Testing

Both projects' unit tests run on Vitest (migrated from Karma/Jasmine; merged to `master`). Use the `angular-vitest-testing` skill (`.claude/skills/angular-vitest-testing/SKILL.md`) when writing or fixing specs — it covers the library-project Vitest wiring, a real Vitest 5 typing hazard around custom matchers, and jsdom quirks (`innerText`, `SVGElement.click()`) this repo's specs have hit.

## Architecture migration

The standalone-components/`inject()`/`input()`/`output()` migration described in `best-practices.md`
is mostly done (merged to `master`; the final `input()` completion pass is on
`feature-complete-signal-inputs`, unmerged). No NgModules remain anywhere in the workspace; the
library's public API changed from `TreeviewModule.forRoot()` to `provideTreeview()` as part of this (a
breaking change for consumers). `ChangeDetectionStrategy.OnPush` and `computed()`/signals-for-local-state
(beyond the inputs themselves) are still unstarted — see `best-practices.md`'s status section for
exactly what's done vs. pending before assuming either is covered. Note: if you're using
`linkedSignal()` to derive a writable signal from an input elsewhere in this codebase, don't reach for
`effect()` instead — effects run asynchronously (scheduled for a later microtask), so code that reads
the effect-set value synchronously right after component creation (e.g. in `ngOnChanges`) can see a
stale/initial value. This bit `DropdownTreeviewSelectComponent`'s `value` input once already.

## Coding and commit conventions

- `best-practices.md` — TypeScript/Angular/accessibility rules, with a status section at the top
  tracking what's done vs. pending in the architecture migration above. Read that section before
  treating anything in the rest of the file as a live violation to fix.
- `git-conventions.md` — commit message format (Conventional Commits) and branch naming
  (`<type>-<description>`, e.g. `feature-angular-22-upgrade`). Applies to new work; existing history
  predates it and isn't retroactively flagged.
