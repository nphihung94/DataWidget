# Icon Library — Base.vn Design System

All icons use `currentColor` for fill/stroke — they inherit text color automatically.
Standard sizes: `16` (sm/inline), `20` (default), `24` (lg/header).
Stroke width: 1.5px at 20px, 1.25px at 16px, 1.75px at 24px.
All paths use `strokeLinecap="round"` and `strokeLinejoin="round"`.

## Icon Component

```tsx
interface IconProps {
  size?: 16 | 20 | 24;
  className?: string;
  'aria-label'?: string;
  'aria-hidden'?: boolean;
}

// Use this wrapper for every icon
const Icon = ({ size = 20, className = '', 'aria-label': ariaLabel, 'aria-hidden': ariaHidden, children }: IconProps & { children: React.ReactNode }) => (
  <svg
    width={size} height={size}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label={ariaLabel}
    aria-hidden={ariaHidden ?? !ariaLabel}
    role={ariaLabel ? 'img' : undefined}
  >
    {children}
  </svg>
);
```

---

## Navigation Icons

### ChevronDown
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M5 7.5l5 5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### ChevronUp
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M15 12.5L10 7.5l-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### ChevronLeft
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M12.5 5l-5 5 5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### ChevronRight
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M7.5 5l5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### ArrowLeft
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M16.5 10H3.5M3.5 10l5-5M3.5 10l5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### ArrowRight
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M3.5 10h13m0 0l-5-5m5 5l-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### Menu (Hamburger)
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### Close (X)
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

---

## Action Icons

### Plus
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### Minus
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M4 10h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### Edit (Pencil)
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M14.5 3.5a2.121 2.121 0 0 1 3 3L6.5 17.5l-4 1 1-4L14.5 3.5z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### Trash
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M4 6h12M8 6V4h4v2M15 6l-1 11H6L5 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M9 10v4M11 10v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### Copy
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <rect x="7" y="7" width="10" height="10" rx="2" stroke="currentColor" stroke-width="1.5"/>
  <path d="M7 13H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### Download
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M10 3v9m0 0l-3.5-3.5M10 12l3.5-3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M3 14v1a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### Upload
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M10 13V4m0 0L6.5 7.5M10 4l3.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M3 14v1a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### Search
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <circle cx="9" cy="9" r="5.5" stroke="currentColor" stroke-width="1.5"/>
  <path d="M16.5 16.5l-3.5-3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### Filter
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M3 5h14M6 10h8M9 15h2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### Sort
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M7 4v12M7 16l-3-3m3 3l3-3M13 16V4M13 4l3 3m-3-3l-3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### Refresh
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M3.5 10A6.5 6.5 0 0 1 14.5 5.3M16.5 10a6.5 6.5 0 0 1-11 4.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M14.5 3v3h3M3 14v3H6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### MoreHorizontal (3 dots)
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <circle cx="5" cy="10" r="1.25" fill="currentColor"/>
  <circle cx="10" cy="10" r="1.25" fill="currentColor"/>
  <circle cx="15" cy="10" r="1.25" fill="currentColor"/>
</svg>
```

### MoreVertical
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <circle cx="10" cy="5" r="1.25" fill="currentColor"/>
  <circle cx="10" cy="10" r="1.25" fill="currentColor"/>
  <circle cx="10" cy="15" r="1.25" fill="currentColor"/>
</svg>
```

---

## Status / Feedback Icons

### Check
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M4 10l4.5 4.5 7.5-8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### CheckCircle
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.5"/>
  <path d="M6.5 10l2.5 2.5 4.5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### Warning (Triangle)
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M10 3L17.5 16.5H2.5L10 3z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M10 9v3M10 13.5v.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### InfoCircle
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.5"/>
  <path d="M10 7v1.5M10 10v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### ErrorCircle
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.5"/>
  <path d="M7.5 7.5l5 5M12.5 7.5l-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

---

## Common App Icons

### Home
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M3 9.5L10 3l7 6.5V17a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M7.5 18V13h5v5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### Settings (Gear)
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <circle cx="10" cy="10" r="2.5" stroke="currentColor" stroke-width="1.5"/>
  <path d="M10 3v1.5M10 15.5V17M3 10h1.5M15.5 10H17M5.05 5.05l1.06 1.06M13.89 13.89l1.06 1.06M5.05 14.95l1.06-1.06M13.89 6.11l1.06-1.06" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### User
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <circle cx="10" cy="7.5" r="3" stroke="currentColor" stroke-width="1.5"/>
  <path d="M3.5 17c0-3.3 2.9-6 6.5-6s6.5 2.7 6.5 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### Bell (Notification)
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M10 3a5.5 5.5 0 0 0-5.5 5.5c0 3-1.5 4-1.5 4h14s-1.5-1-1.5-4A5.5 5.5 0 0 0 10 3z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M8.5 15.5a1.5 1.5 0 0 0 3 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### Mail
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <rect x="2.5" y="4.5" width="15" height="11" rx="2" stroke="currentColor" stroke-width="1.5"/>
  <path d="M2.5 7l7.5 5 7.5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### Calendar
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <rect x="2.5" y="4" width="15" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/>
  <path d="M7 2.5v3M13 2.5v3M2.5 9h15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### Chart (Bar)
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M3 16.5h14M6 16.5V11M10 16.5V7M14 16.5V4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### Dashboard
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <rect x="2.5" y="2.5" width="6.5" height="7" rx="1.5" stroke="currentColor" stroke-width="1.5"/>
  <rect x="11" y="2.5" width="6.5" height="4" rx="1.5" stroke="currentColor" stroke-width="1.5"/>
  <rect x="11" y="10" width="6.5" height="7.5" rx="1.5" stroke="currentColor" stroke-width="1.5"/>
  <rect x="2.5" y="12" width="6.5" height="5.5" rx="1.5" stroke="currentColor" stroke-width="1.5"/>
</svg>
```

### Tag (Label)
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M3 3h7l7 7-7 7L3 10V3z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="7" cy="7" r="1" fill="currentColor"/>
</svg>
```

### Link (Chain)
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M8 12a4 4 0 0 0 5.66 0l2-2a4 4 0 0 0-5.66-5.66L9 5.34" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M12 8a4 4 0 0 0-5.66 0l-2 2a4 4 0 0 0 5.66 5.66L11 14.66" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
```

### Eye (Visible)
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="10" cy="10" r="2.5" stroke="currentColor" stroke-width="1.5"/>
</svg>
```

### EyeOff (Hidden)
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M4 4l12 12M7.5 7.5A2.5 2.5 0 0 0 12.5 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M5.5 5.5C3.6 6.8 2 10 2 10s3 6 8 6a8.5 8.5 0 0 0 4.5-1.5M8 4.1A8 8 0 0 1 10 4c5 0 8 6 8 6a14 14 0 0 1-2 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### Lock
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <rect x="3.5" y="9" width="13" height="9.5" rx="2" stroke="currentColor" stroke-width="1.5"/>
  <path d="M7 9V6.5a3 3 0 0 1 6 0V9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <circle cx="10" cy="13.5" r="1.25" fill="currentColor"/>
</svg>
```

### Logout
```svg
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M7.5 17H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h3.5M13 14l4-4-4-4M17 10H8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

---

## React Icon Components (ready to use)

```tsx
// Copy this pattern for each icon
export const IconChevronDown = ({ size = 20, className = '' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const IconSearch = ({ size = 20, className = '' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M16.5 16.5l-3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

export const IconPlus = ({ size = 20, className = '' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

export const IconClose = ({ size = 20, className = '' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

export const IconSpinner = ({ size = 20, className = '' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={`animate-spin ${className}`} aria-hidden="true">
    <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="2" strokeOpacity="0.2"/>
    <path d="M17.5 10A7.5 7.5 0 0 1 10 17.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);
```

---

## Icon Usage Rules

1. Always set `aria-hidden="true"` when icon is decorative (has adjacent text label)
2. Set `aria-label="descriptive text"` when icon is the ONLY indicator (icon buttons)
3. Never use `width`/`height` in CSS to scale — use the `size` prop instead
4. Use `currentColor` — never hardcode colors in SVG
5. Icon buttons must have minimum 44px touch target (use padding)
