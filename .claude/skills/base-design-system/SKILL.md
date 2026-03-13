---
name: base-vn-design-system
description: >
  Use this skill whenever building UI components, pages, or interfaces using the Base.vn Design System.
  Triggers on any request to: create React/HTML components, build dashboards, design forms, implement
  navigation, create buttons/inputs/cards/modals, build Vietnamese-market SaaS UIs, or implement
  any component from the Base.vn component library. Always use this skill when the user mentions
  Base.vn, base design system, or asks for components that should match the Base.vn style — even
  if they don't explicitly say "Base.vn".
---

# Base.vn Design System Skill

A complete reference for implementing the Base.vn Beta Design System V0.2 — a modern, 8px-grid design system built for Vietnamese SaaS products.

## Quick Reference

- **Grid**: 8px base unit — all spacing/sizing must be multiples of 4px or 8px
- **Border radius**: 4px (sm), 6px (md), 8px (lg), 12px (xl), 16px (2xl), 9999px (full)
- **Primary font**: Inter (fallback: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif)
- **Icon system**: Custom SVG icons, 16×16, 20×20, 24×24 — always pixel-perfect
- **Shadows**: 4-level elevation system

Read the component catalogs in `references/` before implementing any component. Each file covers one domain.

## Design Principles

1. **Clarity first** — Every element has clear visual hierarchy. Never decorate without purpose.
2. **8px spatial system** — Consistent rhythm through multiples of 8 (4 for tight contexts).
3. **Token-driven** — Use semantic tokens (e.g. `color.text.primary`) not raw hex values in code.
4. **Accessible by default** — WCAG AA contrast ratios, keyboard navigable, ARIA labels.
5. **Component composability** — Atoms → Molecules → Organisms. Never skip levels.
6. **Vietnamese-aware** — Font sizes account for Vietnamese diacritics (line-height ≥ 1.5).

---

## Color System

### Primitive Palette

```
Gray scale (Neutral):
  neutral-0:    #FFFFFF
  neutral-50:   #F8F9FA
  neutral-100:  #F1F3F5
  neutral-200:  #E9ECEF
  neutral-300:  #DEE2E6
  neutral-400:  #CED4DA
  neutral-500:  #ADB5BD
  neutral-600:  #868E96
  neutral-700:  #495057
  neutral-800:  #343A40
  neutral-900:  #212529

Brand Blue (Primary):
  blue-50:   #EFF6FF
  blue-100:  #DBEAFE
  blue-200:  #BFDBFE
  blue-300:  #93C5FD
  blue-400:  #60A5FA
  blue-500:  #3B82F6   ← Primary action
  blue-600:  #2563EB   ← Hover state
  blue-700:  #1D4ED8
  blue-800:  #1E40AF
  blue-900:  #1E3A8A

Success Green:
  green-50:  #F0FDF4
  green-500: #22C55E
  green-600: #16A34A
  green-700: #15803D

Warning Amber:
  amber-50:  #FFFBEB
  amber-500: #F59E0B
  amber-600: #D97706
  amber-700: #B45309

Danger Red:
  red-50:   #FEF2F2
  red-500:  #EF4444
  red-600:  #DC2626
  red-700:  #B91C1C
```

### Semantic Tokens (Use these in code)

```
Background:
  bg.default:      neutral-0      (#FFFFFF)
  bg.subtle:       neutral-50     (#F8F9FA)
  bg.muted:        neutral-100    (#F1F3F5)
  bg.emphasis:     neutral-800    (#343A40)

Text:
  text.primary:    neutral-900    (#212529)
  text.secondary:  neutral-600    (#868E96)
  text.tertiary:   neutral-500    (#ADB5BD)
  text.disabled:   neutral-400    (#CED4DA)
  text.inverse:    neutral-0      (#FFFFFF)
  text.link:       blue-600       (#2563EB)

Border:
  border.default:  neutral-200    (#E9ECEF)
  border.strong:   neutral-300    (#DEE2E6)
  border.focus:    blue-500       (#3B82F6)

Interactive:
  interactive.primary:         blue-500   (#3B82F6)
  interactive.primaryHover:    blue-600   (#2563EB)
  interactive.primaryActive:   blue-700   (#1D4ED8)
  interactive.danger:          red-500    (#EF4444)
  interactive.dangerHover:     red-600    (#DC2626)

Status:
  status.success:  green-500  (#22C55E)
  status.warning:  amber-500  (#F59E0B)
  status.error:    red-500    (#EF4444)
  status.info:     blue-500   (#3B82F6)
```

---

## Typography Scale

Font family: `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`

| Token        | Size  | Weight | Line Height | Usage                       |
|-------------|-------|--------|-------------|------------------------------|
| display-2xl | 72px  | 700    | 1.1         | Hero / Landing                |
| display-xl  | 60px  | 700    | 1.1         | Hero sections                 |
| display-lg  | 48px  | 700    | 1.1         | Page headers                  |
| display-md  | 36px  | 600    | 1.2         | Section titles                |
| display-sm  | 30px  | 600    | 1.2         | Card headers                  |
| text-xl     | 20px  | 600    | 1.4         | Sub-section titles            |
| text-lg     | 18px  | 500    | 1.5         | Lead paragraphs               |
| text-md     | 16px  | 400    | 1.5         | Body text (default)           |
| text-sm     | 14px  | 400    | 1.5         | Secondary text, labels        |
| text-xs     | 12px  | 400    | 1.5         | Captions, helper text         |
| text-2xs    | 10px  | 400    | 1.5         | Badges, small tags            |

---

## Spacing Scale

Based on 8px grid. Use only these values:

```
space-0:    0px
space-1:    4px    (half unit)
space-2:    8px    (1 unit)
space-3:    12px
space-4:    16px   (2 units)
space-5:    20px
space-6:    24px   (3 units)
space-8:    32px   (4 units)
space-10:   40px
space-12:   48px   (6 units)
space-16:   64px
space-20:   80px
space-24:   96px
```

---

## Shadow / Elevation

```
shadow-xs:  0 1px 2px rgba(0,0,0,0.05)
shadow-sm:  0 1px 3px rgba(0,0,0,0.10), 0 1px 2px rgba(0,0,0,0.06)
shadow-md:  0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.06)
shadow-lg:  0 10px 15px rgba(0,0,0,0.10), 0 4px 6px rgba(0,0,0,0.05)
shadow-xl:  0 20px 25px rgba(0,0,0,0.10), 0 10px 10px rgba(0,0,0,0.04)
shadow-2xl: 0 25px 50px rgba(0,0,0,0.25)
```

---

## Component Catalog — Quick Index

For full specs of each component, read the matching reference file:

| Component Group   | Reference File                          | Includes                                    |
|-------------------|-----------------------------------------|---------------------------------------------|
| Buttons           | `references/buttons.md`                 | Primary, Secondary, Ghost, Danger, Icon Btn |
| Form Controls     | `references/form-controls.md`           | Input, Textarea, Select, Checkbox, Radio, Toggle |
| Navigation        | `references/navigation.md`              | Topbar, Sidebar, Breadcrumb, Tabs, Pagination |
| Cards & Surfaces  | `references/cards-surfaces.md`          | Card, Panel, Divider, Callout               |
| Feedback          | `references/feedback.md`                | Alert, Toast, Badge, Tag, Progress, Spinner |
| Overlay           | `references/overlay.md`                 | Modal, Drawer, Tooltip, Popover, Dropdown   |
| Data Display      | `references/data-display.md`            | Table, List, Avatar, Empty State, Skeleton  |
| Icons             | `references/icons.md`                   | Full SVG icon library (pixel-perfect)       |

---

## Implementation Rules

### CSS / Tailwind Setup

When implementing, use CSS custom properties tied to tokens:

```css
:root {
  /* Colors */
  --color-primary: #3B82F6;
  --color-primary-hover: #2563EB;
  --color-text-primary: #212529;
  --color-text-secondary: #868E96;
  --color-border: #E9ECEF;
  --color-bg: #FFFFFF;
  --color-bg-subtle: #F8F9FA;

  /* Typography */
  --font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;

  /* Radius */
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-xl: 12px;
  --radius-full: 9999px;
}
```

### React Component Pattern

All components follow this structure:
```tsx
interface ComponentProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}
```

### Icon Usage

- Always import from the SVG icon set
- Use `currentColor` for fill/stroke so icons inherit text color
- Never scale icons with CSS `transform` — use the correct size variant
- Standard sizes: 16px (inline/small), 20px (default), 24px (large/header)

---

## Do & Don't

| Do ✅                                      | Don't ❌                                        |
|--------------------------------------------|------------------------------------------------|
| Use semantic color tokens                  | Use raw hex values in components               |
| Maintain 8px grid spacing                  | Use arbitrary spacing like 7px or 13px         |
| Use Inter font with proper line-height     | Override to system fonts without fallbacks     |
| Include focus states on interactive items  | Remove outline/ring on focus                   |
| Use SVG icons from the icon set            | Use font icons or low-res PNG                  |
| Test contrast ratio ≥ 4.5:1               | Use light gray text on white bg without check  |
