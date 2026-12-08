# Best Practices

You are an expert in TypeScript, Angular, and scalable web application development. You write
functional, maintainable, performant, and accessible code following Angular and TypeScript best
practices.

**Status (2026-12, `feature-complete-signal-inputs` branch, unmerged):** the Angular 16 → 22 version
upgrade is done, and the standalone/signals architectural migration is now **mostly done** too:

- ✅ All components/directives/pipes are standalone (no NgModules remain anywhere in the workspace).
- ✅ `inject()` replaces constructor injection everywhere.
- ✅ `output()` replaces every `@Output()`.
- ✅ `input()` replaces every `@Input()` (18/18 — completed in two passes; the last 7 needed per-case
  handling rather than the automated schematic's output):
  - `config` fields (`TreeviewComponent`, `TreeviewItemComponent`, `DropdownTreeviewComponent`,
    `DropdownTreeviewSelectComponent`) had a constructor-assigned default — converted to
    `input(defaultValue)`, which supports this natively.
  - `TreeviewComponent.items` is read inside `ngOnChanges` — confirmed signal inputs still trigger
    `ngOnChanges` (the `SimpleChanges` entry still populates correctly), so this converted with no
    lifecycle change, just updating every `this.items` read to `this.items()`.
  - `TreeviewItemComponent.item` had no complications at all beyond updating read-sites.
  - `DropdownTreeviewSelectComponent.value` is the one genuinely different case: the component both
    reads it and **writes** to it internally (to drive `[(value)]` two-way binding via `valueChange`),
    which a plain `input()` can't do (inputs are read-only from the component's own code). Solved with
    `linkedSignal(() => this.value())` for an internal, independently-writable `internalValue` — not
    `effect()`, which was tried first and found to be the wrong primitive: effects are scheduled
    asynchronously (confirmed via Angular's own docs — "effects always execute asynchronously, during
    change detection"), so `internalValue` was still `undefined` when `ngOnChanges`/`updateSelectedItem()`
    read it synchronously right after the component was created, breaking the dropdown's initial
    selected-value display. `linkedSignal`'s derivation runs synchronously, which is what this needed.
- ✅ Native control flow (`@if`/`@for`/`@switch`) — done automatically at the Angular 21 upgrade hop,
  before this migration even started.
- ✅ `@HostBinding`/`@HostListener` → `host` object — done for `dropdown.directive.ts`, the only file
  that used them.
- ⬜ **Not started:** `ChangeDetectionStrategy.OnPush` (still `Eager` everywhere — the explicit,
  backward-compatible form of the pre-v22 default. Switching requires auditing every state-mutation
  path across `TreeviewComponent`/`TreeviewItemComponent` for OnPush compatibility, since they mutate
  plain object fields directly rather than going through an immutable-update pattern).
- ⬜ **Not started:** `computed()`/signals for local component state beyond the inputs themselves
  (would mean rewriting `TreeviewComponent`'s/`TreeviewItemComponent`'s remaining internal state —
  `filterItems`, `selection`, `allItem` — which currently relies on plain fields mutated directly and
  `ngOnChanges`/`ngOnInit` lifecycle hooks).

Both remaining items are substantial behavioral redesigns that deserve their own dedicated pass, not
something to infer as "already covered" by this migration. Don't flag current `Eager`/plain-field code
as violating the rules below until that separate work actually happens.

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
- Use `input()` and `output()` functions instead of decorators (done — all inputs and outputs are
  signal-based)
- Use `computed()` for derived state, once migrated to signals (local state beyond inputs is still
  plain fields — see the status note above)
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
- **Do NOT** use `providedIn: 'root'` for `TreeviewConfig`, `TreeviewI18n`, or `TreeviewEventParser` —
  these are deliberately provided per-injector-tree via `provideTreeview()` (and are routinely
  overridden per-component in the demo app, e.g. `CityTreeviewI18n`/`DropdownTreeviewSelectI18n`).
  Forcing `providedIn: 'root'` would make them true app-wide singletons and break that override
  pattern. Only apply `providedIn: 'root'` to a genuinely new, truly global service if one is ever
  introduced — don't flag the existing `@Injectable()` (no `providedIn`) on these three as a violation.
- Use the `inject()` function instead of constructor injection (done — see the
  `feature-standalone-signals-migration` branch)
