# VIVORA Design System V2.0 (SMP 03)

## Brand Palette (Flat — Zero Gradients)
- **Emerald**: `#164B43` (hover `#103A34`)
- **Sage**: `#8EAEA0`
- **Ivory**: `#F8F5ED` (surface `#FFFFFF`, muted `#EFEBE1`)
- **Champagne Gold**: `#D8B784` (deep `#9E7C48`)
- **Soft Rose**: `#D8A59C`
- **Ink**: `#222D2A` (dark canvas `#111715`, surface `#18201E`, elevated `#202A27`)

## Density & Motion Tokens
- `[data-density="compact"]` and `[data-density="comfortable"]` persisted cleanly in UI preferences (`localStorage`).
- Transitions strictly restrained (150–250ms) and disabled automatically under `prefers-reduced-motion: reduce`.
- Accessible focus rings (`:focus-visible`) use `--accent-primary`.

## Typography & Layout Discipline
- Display: `Cormorant Garamond` / CJK serif fallback.
- Body/UI: `Plus Jakarta Sans` / CJK sans fallback.
- Numeric/Price/IDs: `IBM Plex Mono` with `tabular-nums`.
- Compact 48px 3-zone primary header + 36px secondary utility/workspace bar.
- Mobile touch targets ≥ 44px on primary navigation controls.
