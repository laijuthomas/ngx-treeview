---
name: angular-vitest-testing
description: Reference for this repo's Vitest-based test setup (migrated from Karma/Jasmine). Use when writing or fixing specs, debugging test failures after dependency bumps, or extending the custom matchers in projects/angular-treeview/src/testing/jasmine-matchers.ts.
---

# Vitest testing in this repo

Both projects (`angular-treeview` library, `angular-ngx-treeviewview` demo app) run tests via
`@angular/build:unit-test` with `runner: vitest`. The demo app currently has zero spec files — the
library's 138 specs under `projects/angular-treeview/src/lib/**/*.spec.ts` are the real suite.

Run the library's tests: `npx ng test angular-treeview --watch=false` (or `npx ng test angular-treeview`
for watch mode).

## How a library project gets wired to Vitest

Angular's `migrate-karma-to-vitest` schematic (`ng update @angular/cli --name migrate-karma-to-vitest`)
**only migrates application-type projects** — it explicitly skips library projects. The library's
`angular.json` entry needed manual configuration (already done in this repo — this section is for
reference if it ever needs reconstructing or if a new library project is added):

1. The library's `build` target must use `@angular/build:ng-packagr` (not the deprecated
   `@angular-devkit/build-angular:ng-packagr`). Confirmed by reading
   `node_modules/@angular/build/src/builders/unit-test/builder.js`: the `unit-test` builder's
   `buildTarget` option only resolves against `@angular/build:application`, `@angular/build:library`,
   or `@angular/build:ng-packagr` — nothing else.
2. Add a `testing` configuration under that `build` target (mirroring the demo app's pattern), and
   point the `test` target's `buildTarget` at it: `":build:testing"`.
3. Set `test` target: `"builder": "@angular/build:unit-test"`, `"options": { "runner": "vitest", "buildTarget": ":build:testing", "tsConfig": "projects/angular-treeview/tsconfig.spec.json" }`.
4. `projects/angular-treeview/tsconfig.spec.json`'s `"types"` array must be `["vitest/globals"]`, not
   `["jasmine"]`.
5. `jsdom` must be installed as a devDependency — it is not pulled in automatically for library
   projects the way it apparently is for some application setups.

## Refactoring Jasmine specs to Vitest syntax

Use the official schematic rather than hand-converting: `ng generate @schematics/angular:refactor-jasmine-vitest --project <project> --fake-async`. It only touches `*.spec.ts` files — it will not fix
custom test-infrastructure files like `jasmine-matchers.ts` (see below), and it reformats touched
files to 4-space indentation (a schematic quirk, not a deliberate style choice — don't fight it by
reformatting back).

## Custom matchers (`projects/angular-treeview/src/testing/jasmine-matchers.ts`)

Four custom matchers are used across the specs: `toHaveText`, `toHaveTrimmedText`, `toHaveCssClass`,
`toHaveCssStyle`. They're implemented via Vitest's `expect.extend()`, with TypeScript types declared
via module augmentation.

**Known hazard — do not augment `Assertion`.** Vitest 5.1.2 has two internal, mutually-incompatible
ambient declarations of `Assertion<...>` across its own `.d.ts` chunk files (one with no type-parameter
defaults, one with `R extends void | Promise<void> = void | Promise<void>, T = unknown`). Augmenting
`Assertion<T = any>` (the pattern used for Vitest ≤ 4 and still common in blog posts / older library
docs) triggers `TS2428: All declarations of 'Assertion' must have identical type parameters`, which
**breaks all of Vitest's own global types project-wide** (every global `describe`/`it`/`expect`/`vi`
disappears with `Property 'X' does not exist on type 'typeof import("vitest")'` errors) — not just a
narrow error on the augmentation itself. The fix, confirmed working in this repo:

- Augment `Matchers<R, T>` instead (the interface Vitest's own custom matchers extend), with the exact
  same type-parameter signature vitest uses: `interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown> { ... }`.
- The file containing the augmentation must itself be a module (have at least one top-level `import`
  or `export`) — `declare module 'vitest' { ... }` inside a script-mode file behaves differently and
  can also break the merge. Add a bare `export {};` if the file has no other exports.
- Set `"skipLibCheck": true` in the root `tsconfig.json`. This is the acknowledged workaround even with
  the correct `Matchers` augmentation — without it, a second, narrower conflict between vitest's own
  internal chunks surfaces as a hard compile error instead of being silently ignored (which is what
  happens in most other Vitest 5 setups, where `skipLibCheck` is on by default from `tsc --init` but
  wasn't here).

## jsdom quirks hit in this repo's specs

Vitest's default DOM environment here is jsdom (not a real browser, unlike the old Karma+Chrome setup).
Two gaps surfaced when the full suite first ran:

- **`Element.innerText` is not implemented** (jsdom has no layout engine, and `innerText` depends on
  rendered layout/visibility). Use `.textContent` instead wherever a spec reads text from a `nativeElement` — safe for this library's specs since none rely on hidden-content exclusion.
- **`SVGElement.prototype.click()` is not implemented.** Where a spec needs to click an icon that's
  rendered as an inline `<svg>` (this library's collapse/expand and caret icons are inline SVGs, not
  `<i class="fa-...">` since an earlier icon-library change), use
  `element.dispatchEvent(new MouseEvent('click', { bubbles: true }))` instead of `.click()`. The
  `bubbles: true` is required explicitly — unlike a real user click, a manually constructed `MouseEvent`
  defaults to `bubbles: false`, and the actual `(click)` handler in this library's templates is
  typically on an ancestor `<i>`, not the `<svg>` itself.
- **Don't cache a `DebugElement` across a state change that swaps DOM nodes.** This library's
  collapse/expand icon is rendered via `@switch` on two different `<svg>` variants (not a class toggle
  on one persistent node) — a `DebugElement` captured before the toggle still "finds" the pre-toggle
  node reference afterward (stale, not auto-updated), so a test must re-query after triggering the
  change, not reuse the earlier capture. This wasn't exposed by Karma + Jasmine's `fakeAsync`/`tick()`
  timing, but is exposed consistently by Vitest's `vi.advanceTimersByTimeAsync()`/`vi.runOnlyPendingTimersAsync()`
  equivalents — re-query defensively any time a test asserts on an element across a state-changing
  action, regardless of runner.

## Files that look like specs but aren't

Vitest's file discovery treats every `*.spec.ts` matched by `tsConfig`'s `include` as a test file and
fails the run (`No test suite found`) if one has no `describe` block. Karma tolerated this silently.
`projects/angular-treeview/src/lib/testings/treeview-item-template.fixture.ts` (previously named
`...template.spec.ts`) is a data-fixture file, not a test — it was renamed off the `.spec.ts` glob for
this reason. If another such fixture file turns up, rename it the same way rather than suppressing the
error some other way.
