# Code Review Rules — workana-portfolio

## General
- Use TypeScript strict mode
- Prefer `const` over `let`, never `var`
- Named exports preferred over default exports
- No `any` types — use `unknown` and narrow

## Astro
- Components use `<script>` (not `<script is:global>`) unless cross-component communication is required
- Keep styles scoped with `<style>` — global styles only in Layout or `global.css`
- Use CSS custom properties (variables) for theming
- Mobile-first responsive design

## TypeScript
- Prefer interfaces over type aliases for object shapes
- Use discriminated unions for state management
- Avoid non-null assertions (`!`) — use optional chaining and nullish coalescing

## CSS
- Use CSS custom properties for colors, spacing, typography
- Avoid `!important` — restructure selectors instead
- Use modern layout (Flexbox, Grid) over floats
- Transitions and animations via CSS, not JS (unless WAAPI is needed)

## Monorepo (pnpm + Turborepo)
- Shared packages use `workspace:*` protocol
- App-specific code stays in `apps/`
- Shared UI components go in `packages/`
- Never commit lockfile changes without reviewing dependency diff

## Security
- Never commit `.env` files or secrets
- All dependency installs go through `pnpm install --frozen-lockfile` in CI
- New dependencies require manual review before merge
