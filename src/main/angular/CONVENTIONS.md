# Angular UI conventions

## Location and naming

- Generic UI primitives are Spartan (spartan-ng) helm directives/components generated into `libs/ui/<name>/` and use the `hlm-` prefix. Import them via `@spartan-ng/helm/<name>` (e.g. `HlmButtonImports`).
- Domain-specific components stay in their existing feature or `shared/components/<domain>/` locations.
- Generic Card exposes `hlm-card`, `hlm-card-header`, `[hlmCardTitle]`, `[hlmCardDescription]`, `[hlmCardContent]`, and `hlm-card-footer`. Business and product cards are domain wrappers, not generic Card replacements.
- `stock-badge` is a domain wrapper over the Spartan badge (`hlmBadge`); it is not a generic primitive.

## Component API style

- New primitives use signal `input()` / `output()` APIs, `@if` / `@for`, and `ChangeDetectionStrategy.OnPush`.
- Existing decorator-based components remain unchanged until that component is explicitly migrated. Do not mix decorator and signal APIs within one component.
- Styling uses Tailwind utilities combined through `shared/utils/cn.ts`. Spartan helm components use the `classes()` helper from `@spartan-ng/helm/utils`; app code still uses `cn()`. Avoid component `styles` arrays for new primitives.

## Overlays and SSR

- Overlay, popover, tooltip, dropdown, sheet, and dialog behavior comes from Spartan brain primitives (`@spartan-ng/brain`, `brn-` prefix), which build on Angular CDK Overlay and Aria services. Do not hand-roll fixed/overlay elements or introduce a second competing overlay primitive.
- Guard direct DOM access, `document`, `window`, `localStorage`, and media-query APIs with `isPlatformBrowser(PLATFORM_ID)`. Angular hydration is enabled, so direct DOM mutation must remain browser-only and idempotent.

## Theming and text

- Stock shadcn CSS variables and their Tailwind `@theme inline` aliases live in `src/styles.css`. Re-point semantic variables there when brand theming is needed; do not hard-code theme colors in component templates.
- Color mode defaults to the OS preference. An explicit light/dark choice is persisted locally, and selecting system clears it.
- All user-visible UI text must use Transloco. Internal identifiers and non-displayed API values do not require translation.
