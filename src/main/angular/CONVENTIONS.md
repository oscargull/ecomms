# Angular UI conventions

## Location and naming

- Generic UI primitives live in `src/app/shared/components/ui/<name>/` and use the `app-` selector prefix.
- Domain-specific components stay in their existing feature or `shared/components/<domain>/` locations.
- Preserve the existing file name and component export when replacing an existing primitive.
- Generic Card exposes `app-card`, `app-card-header`, `app-card-title`, `app-card-description`, `app-card-content`, and `app-card-footer`. Business, order, and product cards are domain wrappers, not generic Card replacements.

## Component API style

- New primitives use signal `input()` / `output()` APIs, `@if` / `@for`, and `ChangeDetectionStrategy.OnPush`.
- Existing decorator-based components remain unchanged until that component is explicitly migrated. Do not mix decorator and signal APIs within one component.
- Styling uses Tailwind utilities combined through `shared/utils/cn.ts`. Avoid component `styles` arrays for new primitives.

## Overlays and SSR

- Overlay, popover, tooltip, dropdown, drawer, and dialog primitives use Angular CDK Overlay and Aria services, not hand-rolled fixed elements.
- The current `modal` component is the future migration target for the Tier 3 CDK Dialog. Do not add a second competing dialog primitive.
- Guard direct DOM access, `document`, `window`, `localStorage`, and media-query APIs with `isPlatformBrowser(PLATFORM_ID)`. Angular hydration is enabled, so direct DOM mutation must remain browser-only and idempotent.

## Theming and text

- Stock shadcn CSS variables and their Tailwind `@theme inline` aliases live in `src/styles.css`. Re-point semantic variables there when brand theming is needed; do not hard-code theme colors in component templates.
- Color mode defaults to the OS preference. An explicit light/dark choice is persisted locally, and selecting system clears it.
- All user-visible UI text must use Transloco. Internal identifiers and non-displayed API values do not require translation.
