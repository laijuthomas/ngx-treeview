---
name: angular-upgrade
description: Upgrade this Angular workspace (ngx-treeview library + demo app) one major version at a time using ng update. Use whenever the user asks to upgrade Angular, bump to a newer major version, or prepare this repo for a future Angular release.
---

# Angular major-version upgrade

This repo is an Angular workspace with two targets that must both keep working after every bump:

- `projects/angular-treeview` — the published library (`@laijuthomas/ngx-treeview` on npm). Has its own `peerDependencies` on `@angular/common`/`@angular/core` in `projects/angular-treeview/package.json` — these must be bumped too, not just the root `package.json`.
- root app (`src/app`) — the demo app that exercises every library feature (treeview, dropdown-treeview-select, i18n, city/room/book/product examples). It is the manual regression surface since the library has only partial spec coverage.

Angular does not support skipping majors reliably — **always go one major version at a time** (e.g. 16→17→18→19→20→21→22), never jump straight from 16 to 22.

## Before starting

1. Confirm a clean working tree: `git status`. Refuse to proceed on uncommitted changes — ask the user to commit or stash first.
2. Check current versions: `cat package.json | grep '"@angular/core"'` and `node -v`. Each Angular major has a minimum required Node version — check https://angular.dev/reference/versions (or the update guide in step 2 below) before updating, and upgrade Node first if needed.
3. Create or confirm a dedicated branch for the upgrade (e.g. `upgrade/angular-17`). Do not upgrade on `master` directly.

## Per-major-version loop

Repeat this whole loop once per major version — do not try to batch multiple majors into one pass.

1. **Check the official guide.** Fetch `https://update.angular.io/?v=<from>.0-<to>.0` (e.g. `16.0-17.0`) for the exact breaking changes and manual steps for this specific hop. Read it before running anything.
2. **Run `ng update` for the platform first, alone:**
   ```
   npx ng update @angular/core@<next-major> @angular/cli@<next-major>
   ```
   Let its schematics run (they rewrite code automatically for most breaking changes). If it refuses due to peer dependency mismatches, resolve those first rather than forcing.
3. **Update library peer deps** in `projects/angular-treeview/package.json` to match the new `@angular/core`/`@angular/common` major (keep the `^<major>.0.0` pattern already used there).
4. **Update other `ng update`-aware deps** one at a time if the guide calls for it (e.g. `@angular/animations`, `rxjs` if its range needs to move, `zone.js`). Check for CLI builder migration schematics specifically — e.g. the 17/18-era migration from `@angular-devkit/build-angular:browser` + `:dev-server` to the unified `:application` builder (run `npx ng update @angular/cli --name use-application-builder` once the tree is clean — it's an *optional* migration, not automatic). This repo is still on the legacy browser/dev-server builders as of Angular 16, so expect this migration to run on an early hop (done at the 17→18 hop in this repo's history).
   - **Known bug in this schematic (hit at the 17→18 hop):** `use-application-builder` also rewrites the **library** project's `ng-packagr` build target and **both** projects' `karma` test targets to `@angular/build:ng-packagr` / `@angular/build:karma` — but `@angular/build` only ships `application`, `dev-server`, and `extract-i18n` builders (confirmed by inspecting `node_modules/@angular/build/builders.json`). This breaks `ng build angular-treeview` and `ng test` immediately after the migration with "Cannot find builder" errors. Fix: in `angular.json`, revert the library's `build` target back to `"@angular-devkit/build-angular:ng-packagr"` and both `test` targets back to `"@angular-devkit/build-angular:karma"`; re-add `@angular-devkit/build-angular` as a devDependency (the migration removes it from `package.json`/`node_modules` since the demo app no longer needs it) and `npm install`. Only the demo app's `build`/`serve`/`extract-i18n` targets should actually end up on `@angular/build:*`.
   - Also note: the demo app's build output path changes from `dist/<project>` to `dist/<project>/browser` under the new builder — check `gh-pages.js` or any deploy script for a hardcoded path.
5. **Build the library:** `npm run build:lib`. Fix compile errors — check for:
   - Deprecated/removed APIs used in `projects/angular-treeview/src/lib/**` (directives, pipes, `treeview.module.ts`).
   - New stricter template type-checking catching latent bugs.
6. **Build and run the demo app:** `npm run build:demo` then `npm start`. Manually click through every demo route (room, city, book, product, dropdown-treeview-select) — these are the de facto integration tests for the library since they're the fullest exercise of its public API.
7. **Run unit tests:** `npm test`. Fix or update specs under `projects/angular-treeview/src/lib/**/*.spec.ts` — do not delete failing specs to make them pass; understand whether the break is a real regression first.
8. **Check for standalone-components migration opportunities** (relevant from Angular 17 onward) but do NOT force a standalone conversion as part of a routine major bump unless the user asks for it separately — that's a larger, separate refactor from "keep it building on vN". `best-practices.md` at the repo root describes the target end-state (standalone, signals, `inject()`, native control flow) to aim for once that separate migration is undertaken — don't apply it to code on the current major before then.
   - **Exception:** the control-flow migration (`*ngIf`/`*ngFor`/`*ngSwitch` → `@if`/`@for`/`@switch`) was *optional* through Angular 20 but became a **required, automatically-applied** migration at the 20→21 hop in this repo's history — `ng update @angular/core@21` ran it on every template without asking. If a future hop's `ng update` output shows it running unprompted (not listed under "Optional migrations"), accept the result rather than trying to revert it — it's a correct, mechanical rewrite (confirmed by reviewing the diff and a full manual regression pass at the 21 hop), and reverting would just mean staying on syntax Angular itself no longer offers as a choice.
9. **Update `CHANGELOG.md`** with a line noting the Angular major bump.
10. **Commit** with a message like `chore(deps): upgrade to Angular <version>` once build + demo + tests all pass.
11. Only after a clean commit, move to the next major version and repeat from step 1.

Follow `git-conventions.md` at the repo root for every commit message and branch name in this workflow (e.g. branch `feature-angular-<version>-upgrade`, commits like `chore(deps): upgrade to Angular <version>`).

## After reaching the target version

- Update the `"angular 16"` keyword in `projects/angular-treeview/package.json` `keywords` array to reflect the new major (or drop the version-specific keyword if it's gotten stale across multiple bumps).
- Update version-specific mentions in `README.md` and `projects/angular-treeview/README.md` if they name a specific Angular version.
- Do a final full regression pass per step 6 above before cutting a new npm release.
- Bump the library's own `version` in `projects/angular-treeview/package.json` (semver — a major Angular peer dep bump is at minimum a minor, likely a major, release for consumers) before `npm run publish`.

**Status as of the 16 → 22 run (completed in this repo):** reached Angular 22, library version bumped to `2.0.0`. Separate `feature-angular-<N>-upgrade` branches exist for each hop (17 through 22), unmerged — merge them in order, or squash-merge the final branch (`feature-angular-22-upgrade`, which has all prior hops in its history) into `master` once reviewed. The next time this skill runs, it should bump from 22 onward using the same one-major-at-a-time loop.

Two follow-on efforts were started after reaching v22, on separate branches, and are tracked by their own skills — don't fold their guidance into this one:
- Test runner migrated from Karma/Jasmine to Vitest (`feature-migrate-vitest` branch) — see the `angular-vitest-testing` skill for the test-infrastructure specifics (custom matcher typing hazards, jsdom quirks, library-project wiring).
- The standalone-components/signals/`inject()` migration `best-practices.md` describes is still a deliberately separate, unstarted effort as of the Vitest migration — don't conflate the two.

## Common pitfalls specific to this repo

- `allowedCommonJsDependencies: ["lodash"]` in `angular.json` — if a later Angular major changes how CommonJS warnings/bundling works, re-check this still suppresses the lodash warning correctly, or consider migrating the one lodash usage to a native/lighter equivalent.
- The demo app's routing (`app-routing.module.ts`) and NgModule-based bootstrap (`app.module.ts`) are classic (non-standalone) — `ng update` schematics target standalone-first codebases from v17+ for *new* code generation but should not rewrite existing NgModule code unless an explicit standalone-migration schematic is run. Don't run `ng generate @angular/core:standalone` unless asked.
- `gh-pages.js` / demo deploy script — re-verify the demo still deploys correctly after a builder migration (output path can change, e.g. `dist/<app>/browser` under the `application` builder vs. `dist/<app>` previously).
