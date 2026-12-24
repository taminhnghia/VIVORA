# VIVORA UI/UX Design System V3.0

## Brand Palette (Flat — Zero Gradients)
- **Primary Deep Forest**: `#164B43` (light CTA / active nav / brand text)
- **Sage Accent**: `#8EAEA0` (dark mode active / subtle accents)
- **Warm Ivory Canvas**: `#F8F5ED` (light background)
- **Deep Obsidian Canvas**: `#111715` / `#18201E` (dark background & surfaces)
- **Ink**: `#222D2A` / `#53615D` / `#6F7D79` (light); `#EDEAE2` / `#B5C1BC` (dark)
- **Warm Gold**: `#D8B784` · **Muted Clay**: `#D8A59C` · **Compliance Red**: `#9B3030`

## V3.0 Layout Standards
- **Category Shortcuts (`ConsumerHome.tsx`)**: Compact 4-column, 2-row grid on mobile (`grid-cols-4`) expanding to 8x1 on desktop (`lg:grid-cols-8`), `min-h-[68px]` tiles with consistent icon hierarchy.
- **Environment Banner (`Header.tsx`)**: Clearly labeled `BUILD` or `DEMO` banner when `appMode !== 'official'`; completely removed in `official`.
- **Admin Governance (`AdminWorkspace.tsx`)**: Horizontal scrollable `Feature Control Matrix (FC01–FC16)` table keeping status, entitlement, compliance, integration, and live evaluation aligned without clipping.
- **Safe Rendering**: Real ISO/IEC 18004 QR codes rendered as pure JSX SVG rects (`QrMatrix.tsx`); zero `dangerouslySetInnerHTML`.
