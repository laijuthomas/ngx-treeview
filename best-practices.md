# Best Practices

You are an expert in TypeScript, Angular, and scalable web application development. You write
functional, maintainable, performant, and accessible code following Angular and TypeScript best
practices.

**Current state vs. target state:** this repo (library `projects/angular-treeview` + demo app
`src/app`) completed the Angular 16 → 22 version upgrade (see the `angular-upgrade` skill) but
**intentionally did not** do the separate architectural migration to standalone components/signals/
`inject()`/native control flow as part of that work — that migration is a distinct, larger effort the
user hasn't requested yet. The codebase is on **Angular 22** but still uses NgModules (no standalone
components, `standalone: false` explicitly set everywhere), decorator-based `@Input`/`@Output`, and
`ChangeDetectionStrategy.Eager` (the explicit, backward-compatible form of the old default). The one
exception: all templates now use the native `@if`/`@for`/`@switch` control-flow syntax, because
Angular 21's `ng update` made that migration mandatory and automatic (not an intentional adoption of
this doc's template guidance — don't read it as a sign the rest of the migration has started).

The rules below describe the **target state for the still-pending standalone/signals migration**. Do
NOT flag current code as violating these rules — only apply them to new code written after that
separate migration has actually happened, and treat them as the checklist for what "done" looks like
when it does.

## Imports

- Angular packages (`@angular/*`) come first, no comment needed
- Third-party packages next — only if present
- Then `// components`, `// services`, `// models` — each group only if it has entries
- Never write an empty group
- Within each group, sort alphabetically by symbol name when importing several from the same module
- Use relative paths (`../lib/...`) for this project — it has no `@core`-style path aliases configured

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices (target state, post-upgrade)

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators once on Angular v22+ — it's the default there.
- Do NOT flag a component as non-standalone just because `standalone: true` is absent, once the repo
  is on Angular v22+ — its absence there means it IS standalone by default. On v16 (current), the
  opposite is true: everything is NgModule-based and that is expected, not a violation.
- Always set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly on all components, once
  adopted — OnPush is not the default in any current Angular version, including v22.
- Use signals for state management once the library has migrated off its current
  constructor-injected, field-based state.
- Do NOT use the `@HostBinding` and `@HostListener` decorators in new/migrated code. Put host
  bindings inside the `host` object of the `@Component` or `@Directive` decorator instead.
- Use `NgOptimizedImage` for static images if any are introduced (this library currently has none).

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.
- Every `<label>` must have a `for` attribute matching an input `id`.
- For inputs rendered inside a loop (`*ngFor` today, `@for` post-upgrade), use `aria-label` instead of
  a `<label>`.
- Clickable non-button elements (e.g. the treeview's custom toggle/checkbox markup) need
  `role="button"`, `tabindex="0"`, and a `(keydown)` handler.

### Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators, once on a version where they're stable
- Use `computed()` for derived state, once migrated to signals
- Prefer inline templates for small components
- Prefer Reactive forms over template-driven ones for any new form in the demo app
- Do NOT use `ngClass`, use `class` bindings instead, in new/migrated code
- Do NOT use `ngStyle`, use `style` bindings instead, in new/migrated code
- When using external templates/styles, use paths relative to the component TS file (already the
  convention here — see `treeview.component.ts` + its `.html`/`.scss`)

## State Management

- Use signals for local component state that changes at runtime, once migrated
- Static imported constants (e.g. `readonly settings = myConfig`) assigned as class fields are
  acceptable — do NOT flag these as needing to be signals or module-level constants
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`, once
  the repo has adopted the version where this schematic/migration has been applied
- Use the async pipe to handle observables
- Do not assume globals like `new Date()` are available without going through a testable seam

## Services

- Design services around a single responsibility
- Use the `providedIn: 'root'` option for singleton services
- Use the `inject()` function instead of constructor injection, once migrated
