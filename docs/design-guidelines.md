# Vibe Widget — Design Guidelines

> Financial/transactional data visualization widget library.
> Stack: Pure HTML/CSS, jQuery 3.x, Chart.js 4.x. No build tools.
> Design System: **Base.vn DS V0.2** — clean flat light-mode.

---

## 1. Design Philosophy

**Clarity first.** Information-dense but legible. Every element earns its place.

Core principles:
- **Clarity first** — visual hierarchy guides the eye, no decoration without purpose
- **8px spatial system** — all spacing multiples of 4px or 8px only
- **Token-driven** — all values via CSS custom properties
- **Light-mode default** — white surfaces, light gray backgrounds
- **Accessible** — WCAG 2.1 AA minimum

---

## 2. Color Tokens

```css
:root {
  --color-primary:        #3B82F6;
  --color-primary-hover:  #2563EB;
  --color-text-primary:   #212529;
  --color-text-secondary: #868E96;
  --color-text-tertiary:  #ADB5BD;
  --color-border:         #E9ECEF;
  --color-border-strong:  #DEE2E6;
  --color-bg:             #FFFFFF;
  --color-bg-subtle:      #F8F9FA;
  --color-bg-muted:       #F1F3F5;
  --color-success:        #22C55E;
  --color-warning:        #F59E0B;
  --color-danger:         #EF4444;
}
```

### Chart Palette (8-color)

| Series | Value | Name |
|--------|-------|------|
| 1 | `#3B82F6` | Blue |
| 2 | `#8B5CF6` | Violet |
| 3 | `#22C55E` | Emerald |
| 4 | `#F59E0B` | Amber |
| 5 | `#EF4444` | Red |
| 6 | `#06B6D4` | Cyan |
| 7 | `#F97316` | Orange |
| 8 | `#A78BFA` | Lavender |

### Semantic Badge Colors

| State | Background | Text |
|-------|------------|------|
| Success | `#DCFCE7` | `#15803D` |
| Warning | `#FEF3C7` | `#92400E` |
| Danger | `#FEE2E2` | `#991B1B` |
| Neutral | `#F1F3F5` | `#868E96` |

### Drill Context Bar (amber)

| Token | Value |
|-------|-------|
| Background | `#FFFBEB` |
| Border | `#FDE68A` |
| Text | `#78350F` |
| Icon/link | `#92400E` |

---

## 3. Typography

Font: **Inter** — loaded via Google Fonts CDN.

```css
--font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

### Type Scale

| Role | Size | Weight | Usage |
|------|------|--------|-------|
| text-xs | 12px | 400 | Captions, helper text, badge labels |
| text-sm | 14px | 400/500 | Labels, secondary info |
| text-md | 16px | 400 | Body (default) |
| text-lg | 18px | 500 | Lead paragraphs |
| text-xl | 20px | 600 | Sub-section titles |
| display-sm | 30px | 600 | Card headers |
| Widget title | 14px | 600 | Toolbar title |
| Column header | 11px | 600 | Table `th`, uppercase, letter-spacing 0.04em |
| Table body | 13px | 400 | Table `td` |
| KPI value | 16–20px | 700 | Detail panel amount |
| Annotation | 10–11px | 500–600 | Wireframe annotation labels |

### Numeric Formatting

- `font-variant-numeric: tabular-nums` on all numeric cells
- Right-align amount columns (`text-align: right`)
- Positive deltas: `#15803D` + `↑` prefix
- Negative deltas: `#991B1B` + `↓` prefix

---

## 4. Spacing (8px grid)

All spacing must be a **multiple of 4px**.

| Token | Value | Usage |
|-------|-------|-------|
| space-1 | 4px | Icon gaps, tight inline |
| space-2 | 8px | Badge padding, small gaps |
| space-3 | 12px | Input padding, card inner |
| space-4 | 16px | Cell padding, panel padding |
| space-5 | 20px | Section gaps |
| space-6 | 24px | Large section gaps |
| space-8 | 32px | Page padding |
| space-10 | 40px | Large layout gaps |

### Component Padding

| Component | Padding |
|-----------|---------|
| Toolbar | `12px 16px` |
| Filter bar | `10px 16px` |
| Table `th` | `10px 16px` |
| Table `td` | `10px 16px` |
| Breadcrumb bar | `10px 16px` |
| Drill context bar | `10px 16px` |
| Detail panel header | `16px` |
| Detail field row | `10px 16px` |
| Filter chip | `4px 10px` |
| Badge | `2px 8px` |
| Button (sm) | `6px 12px` |
| Button (md) | `8px 16px` |
| Button (primary) | `7px 14px` |

---

## 5. Border Radius

```css
--radius-sm: 4px;   /* avatars, payment chips */
--radius-md: 6px;   /* buttons, inputs, tabs */
--radius-lg: 8px;   /* widget container, modals, dropdowns */
--radius-xl: 12px;  /* large cards */
--radius-full: 100px; /* badges, filter chips */
```

---

## 6. Shadows

```css
--shadow-sm: 0 1px 3px rgba(0,0,0,0.10), 0 1px 2px rgba(0,0,0,0.06);
--shadow-md: 0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.06);
--shadow-lg: 0 10px 15px rgba(0,0,0,0.10), 0 4px 6px rgba(0,0,0,0.05);
```

Usage:
- `shadow-sm` — widget container, cards
- `shadow-md` — dropdowns, axis selector panel
- `shadow-lg` — detail panel overlay

**No glassmorphism. No backdrop-filter. No dark overlays.**

---

## 7. Component Patterns

### Widget Container

```
┌─────────────────────────────────────────────────────┐  border 1px #E9ECEF
│ TOOLBAR: title · tabs · spacer · axis-btn · filter  │  radius 8px, shadow-sm
├─────────────────────────────────────────────────────┤
│ FILTER BAR: date chip · dimension chips · clear      │  bg #F8F9FA
├─────────────────────────────────────────────────────┤
│ [BREADCRUMB: All › APAC › Vietnam › Merchant]       │  (drill-down state only)
├─────────────────────────────────────────────────────┤
│ [DRILL CONTEXT: amber bar with filter summary]       │  (drill-down state only)
├─────────────────────────────────────────────────────┤
│                CONTENT AREA                         │  flex: 1
│         (table / chart / loading state)             │
├─────────────────────────────────────────────────────┤
│ FOOTER: count · pagination · export button          │
└─────────────────────────────────────────────────────┘
```

### View Tabs

Underline style, not boxed. Active: `border-bottom: 2px solid #3B82F6`, `color: #3B82F6`. Inactive: `color: #868E96`.

### Filter Chips

Active: `background: #DBEAFE`, `color: #1D4ED8`, `border: 1px solid #BFDBFE`, `border-radius: 100px`.

### Table

- Header: `bg #F8F9FA`, `border-bottom 1px #DEE2E6`, 11px/600 uppercase secondary
- Row height: `~40px` (10px 16px padding)
- Zebra: even rows `#FAFAFA`
- Hover: `bg #F8F9FA`
- Selected row (drill): `bg #EFF6FF`
- Sticky header: `position: sticky; top: 0`
- Numeric columns: right-aligned, `tabular-nums`

### Breadcrumb (drill-down)

```
All Transactions  ›  APAC  ›  Vietnam  ›  [Merchant — current/bold]
```

- Clickable crumbs: `color: #3B82F6`, hover underline
- Current level: `color: #212529`, `font-weight: 600`, not clickable
- Separator: `color: #ADB5BD`
- Reset button: far right, hover → `color: #EF4444`

### Drill Context Bar

- Background: `#FFFBEB`, border-bottom: `#FDE68A`
- Warning triangle icon + filter summary text 12px/500 `#78350F`
- "Reset to All Transactions" underline link

### Detail Panel

- 360px wide, fixed right overlay in production
- Backdrop: `rgba(0,0,0,0.25)`
- White bg, `shadow-lg`, `radius-lg`
- Close: Escape + click backdrop + × button
- Field grid: `140px label + 1fr value`
- Amount: `16px/700`
- Sub-tx mini-table: 12px, 10px uppercase headers

### Axis Selector Dropdown

- 280px wide panel, `shadow-md`, `radius-lg`
- 2-column grid: X axis (dimension) + Y axis (metric)
- Selected chip: `#DBEAFE` bg, `#1D4ED8` text, `#BFDBFE` border

### Chart: Donut

- Donut hole ratio: **0.60** (r=80, stroke-width=28 for 200px SVG)
- Center: total value `20px/600` + label `11px secondary`
- Segment hover: scale + brighten (Chart.js hover)
- Legend: vertical list, 10px dot + label + amount + %

### Chart: Line

- Smooth curves, tension 0.4 (Chart.js) or cubic bezier (SVG)
- Dots: 4px radius, white fill, 2px colored stroke
- Area fill: gradient, 8–18% opacity
- Grid lines: `#E9ECEF`, 1px
- Axis labels: 10–11px, `#ADB5BD`
- Tooltip: white bg, `#E9ECEF` border, `shadow-md`, radius 6px, Inter 10px

---

## 8. Animation & Transitions

All: `150–200ms ease`. Respect `prefers-reduced-motion`.

| Interaction | Property | Duration |
|-------------|----------|----------|
| Tab switch | opacity, transform | 200ms |
| Row hover | background-color | 100ms |
| Button press | scale 0.97 | 80ms |
| Dropdown open | opacity, transform | 150ms |
| Panel slide in | transform (translateX) | 200ms |
| Chart update | Chart.js easeInOutQuart | 400ms |

---

## 9. Accessibility

- Focus ring: `2px solid #3B82F6`, `outline-offset: 2px`
- Color never sole indicator (always pair with icon/text)
- `aria-sort` on sortable columns
- `aria-expanded` on dropdowns/filter panel
- `role="dialog"` + `aria-modal="true"` on detail panel
- Min touch target: 44×44px
- All contrast ratios ≥ 4.5:1 (WCAG AA)

---

## 10. CSS Architecture

```css
/* All tokens scoped to widget root */
.vibe-widget { /* Base.vn tokens */ }

/* BEM-like naming */
.vw-toolbar {}
.vw-toolbar__tab {}
.vw-toolbar__tab--active {}
.vw-filter-bar {}
.vw-filter-bar__chip {}
.vw-filter-bar__chip--active {}
.vw-breadcrumb {}
.vw-breadcrumb__item {}
.vw-breadcrumb__item--current {}
.vw-drill-context {}
.vw-table {}
.vw-table__row--selected {}
.vw-detail-panel {}
.vw-chart {}
```

Zero global pollution — all styles scoped under `.vibe-widget`.

---

## 11. Responsive Breakpoints

| Breakpoint | Width | Adjustment |
|------------|-------|------------|
| Compact | < 480px | Collapse filter to icon, hide axis label text |
| Tablet | 480–768px | Axis selector in modal, filter panel scrollable |
| Desktop | 768px+ | Full layout |

Widget is embedded — consumer sets container width. Widget adapts via container queries.
