# Feedback Components — Base.vn Design System

## Badge

Small status/count indicator. Never use more than 2 per UI region.

```tsx
type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'outline';
type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;           // Colored dot indicator only
  children?: React.ReactNode;
  className?: string;
}

const badgeVariants: Record<BadgeVariant, string> = {
  default:  'bg-neutral-100 text-neutral-700 border-neutral-200',
  primary:  'bg-blue-50 text-blue-700 border-blue-200',
  success:  'bg-green-50 text-green-700 border-green-200',
  warning:  'bg-amber-50 text-amber-700 border-amber-200',
  error:    'bg-red-50 text-red-700 border-red-200',
  outline:  'bg-transparent text-neutral-700 border-neutral-300',
};

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-neutral-400', primary: 'bg-blue-500',
  success: 'bg-green-500',  warning: 'bg-amber-500',
  error:   'bg-red-500',    outline: 'bg-neutral-400',
};

const badgeSizes: Record<BadgeSize, string> = {
  sm: 'text-[10px] px-1.5 py-0.5 h-5 gap-1',
  md: 'text-xs px-2 py-0.5 h-6 gap-1.5',
  lg: 'text-sm px-2.5 py-1 h-7 gap-1.5',
};

export const Badge = ({ variant = 'default', size = 'md', dot, children, className = '' }: BadgeProps) => (
  <span className={[
    'inline-flex items-center font-medium rounded-full border',
    badgeVariants[variant],
    dot ? (size === 'sm' ? 'w-4 h-4 p-0 justify-center' : size === 'lg' ? 'w-6 h-6 p-0 justify-center' : 'w-5 h-5 p-0 justify-center') : badgeSizes[size],
    className,
  ].join(' ')}>
    {dot
      ? <span className={`rounded-full ${dotColors[variant]} ${size === 'sm' ? 'w-2 h-2' : size === 'lg' ? 'w-3 h-3' : 'w-2.5 h-2.5'}`} />
      : children}
  </span>
);
```

---

## Tag

Removable label for categorization.

```tsx
interface TagProps {
  label: string;
  onRemove?: () => void;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md';
  avatar?: React.ReactNode;
}

const tagVariants: Record<string, string> = {
  default: 'bg-neutral-100 text-neutral-700',
  primary: 'bg-blue-50 text-blue-700',
  success: 'bg-green-50 text-green-700',
  warning: 'bg-amber-50 text-amber-700',
  error:   'bg-red-50 text-red-700',
};

export const Tag = ({ label, onRemove, variant = 'default', size = 'md', avatar }: TagProps) => (
  <span className={[
    'inline-flex items-center gap-1.5 rounded-full font-medium',
    tagVariants[variant],
    size === 'sm' ? 'text-xs h-6 pl-2 pr-1.5' : 'text-sm h-7 pl-2.5 pr-2',
  ].join(' ')}>
    {avatar && <span className="flex-shrink-0">{avatar}</span>}
    {label}
    {onRemove && (
      <button
        onClick={onRemove}
        className="flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity rounded-full p-0.5 -mr-0.5 hover:bg-black/10"
        aria-label={`Remove ${label}`}
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M2 2l6 6M8 2L2 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    )}
  </span>
);
```

---

## Alert (Toast Notification)

```tsx
type AlertVariant = 'info' | 'success' | 'warning' | 'error';

interface AlertProps {
  variant?: AlertVariant;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  onDismiss?: () => void;
  autoClose?: number; // ms
}

const alertConfig: Record<AlertVariant, { icon: React.ReactNode; bg: string; border: string; iconColor: string }> = {
  info: {
    bg: 'bg-white', border: 'border-neutral-200', iconColor: 'text-blue-500',
    icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.25"/><path d="M9 6.5v1M9 9v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  },
  success: {
    bg: 'bg-white', border: 'border-neutral-200', iconColor: 'text-green-500',
    icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.25"/><path d="M6 9l2.5 2.5 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  },
  warning: {
    bg: 'bg-white', border: 'border-neutral-200', iconColor: 'text-amber-500',
    icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 2.5L16 15H2L9 2.5z" stroke="currentColor" strokeWidth="1.25"/><path d="M9 8v3.5M9 13v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  },
  error: {
    bg: 'bg-white', border: 'border-neutral-200', iconColor: 'text-red-500',
    icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.25"/><path d="M7 7l4 4M11 7l-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  },
};

export const Alert = ({ variant = 'info', title, description, actions, onDismiss }: AlertProps) => {
  const cfg = alertConfig[variant];
  return (
    <div className={`flex gap-3 p-4 rounded-xl border shadow-md ${cfg.bg} ${cfg.border} min-w-[300px] max-w-md`} role="alert">
      <span className={`flex-shrink-0 mt-0.5 ${cfg.iconColor}`}>{cfg.icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-neutral-900">{title}</p>
        {description && <p className="text-sm text-neutral-500 mt-0.5">{description}</p>}
        {actions && <div className="flex gap-2 mt-3">{actions}</div>}
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className="flex-shrink-0 p-1 -mt-1 -mr-1 text-neutral-400 hover:text-neutral-600 rounded-lg transition-colors">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
        </button>
      )}
    </div>
  );
};
```

---

## Progress Bar

```tsx
interface ProgressBarProps {
  value: number;         // 0–100
  max?: number;
  variant?: 'default' | 'success' | 'warning' | 'error';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  label?: string;
  showValue?: boolean;
  animated?: boolean;
}

const progressVariants = {
  default: 'bg-blue-500', success: 'bg-green-500',
  warning: 'bg-amber-500', error: 'bg-red-500',
};

const progressSizes = { xs: 'h-1', sm: 'h-1.5', md: 'h-2', lg: 'h-3' };

export const ProgressBar = ({ value, max = 100, variant = 'default', size = 'md', label, showValue, animated }: ProgressBarProps) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {(label || showValue) && (
        <div className="flex items-center justify-between">
          {label && <span className="text-sm font-medium text-neutral-700">{label}</span>}
          {showValue && <span className="text-sm text-neutral-500">{Math.round(pct)}%</span>}
        </div>
      )}
      <div
        className={`w-full rounded-full bg-neutral-100 overflow-hidden ${progressSizes[size]}`}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemax={max}
      >
        <div
          className={[
            'h-full rounded-full transition-all duration-500 ease-out',
            progressVariants[variant],
            animated ? 'animate-pulse' : '',
          ].join(' ')}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
```

---

## Spinner

```tsx
interface SpinnerProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'primary' | 'white' | 'neutral';
}

const spinnerSizes = { xs: 12, sm: 16, md: 20, lg: 28, xl: 40 };
const spinnerColors = { primary: '#3B82F6', white: '#FFFFFF', neutral: '#868E96' };

export const Spinner = ({ size = 'md', variant = 'primary' }: SpinnerProps) => {
  const s = spinnerSizes[size];
  const color = spinnerColors[variant];
  return (
    <svg
      width={s} height={s} viewBox="0 0 24 24" fill="none"
      className="animate-spin"
      aria-label="Loading"
      role="status"
    >
      <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2.5" strokeOpacity="0.2" />
      <path d="M22 12A10 10 0 0 1 12 22" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
};
```

---

## Skeleton Loader

```tsx
interface SkeletonProps {
  width?: string;
  height?: string;
  variant?: 'text' | 'rect' | 'circle';
  className?: string;
  lines?: number; // for text variant
}

export const Skeleton = ({ width, height, variant = 'rect', className = '', lines = 1 }: SkeletonProps) => {
  const base = 'bg-neutral-200 animate-pulse';

  if (variant === 'circle') {
    return <div className={`${base} rounded-full ${className}`} style={{ width: width || height, height: height || width }} />;
  }

  if (variant === 'text' && lines > 1) {
    return (
      <div className={`flex flex-col gap-2 ${className}`}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={`${base} rounded h-4`}
            style={{ width: i === lines - 1 ? '60%' : width || '100%' }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={[
        base,
        variant === 'text' ? 'rounded h-4' : 'rounded-lg',
        className,
      ].join(' ')}
      style={{ width, height: height || (variant === 'text' ? undefined : '100%') }}
    />
  );
};

// Composite skeleton card
export const SkeletonCard = () => (
  <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
    <div className="flex items-center gap-3">
      <Skeleton variant="circle" width="40px" height="40px" />
      <div className="flex-1">
        <Skeleton variant="text" width="40%" />
        <div className="mt-1"><Skeleton variant="text" width="60%" /></div>
      </div>
    </div>
    <Skeleton variant="text" lines={3} />
    <Skeleton variant="rect" height="120px" />
  </div>
);
```
