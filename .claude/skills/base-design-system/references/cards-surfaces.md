# Cards & Surfaces — Base.vn Design System

## Card

Base card with optional header, footer, and actions. Default padding: 24px.

```tsx
interface CardProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  shadow?: 'none' | 'xs' | 'sm' | 'md';
  hoverable?: boolean;
  bordered?: boolean;
  children: React.ReactNode;
  className?: string;
}

const paddingMap = { none: '', sm: 'p-4', md: 'p-6', lg: 'p-8' };
const shadowMap = {
  none: '',
  xs: 'shadow-[0_1px_2px_rgba(0,0,0,0.05)]',
  sm: 'shadow-[0_1px_3px_rgba(0,0,0,0.10),0_1px_2px_rgba(0,0,0,0.06)]',
  md: 'shadow-[0_4px_6px_rgba(0,0,0,0.07),0_2px_4px_rgba(0,0,0,0.06)]',
};

export const Card = ({
  title, subtitle, actions, footer, padding = 'md', shadow = 'xs',
  hoverable, bordered = true, children, className = '',
}: CardProps) => (
  <div
    className={[
      'bg-white rounded-xl overflow-hidden',
      bordered ? 'border border-neutral-200' : '',
      shadowMap[shadow],
      hoverable ? 'cursor-pointer transition-shadow duration-200 hover:shadow-md' : '',
      className,
    ].filter(Boolean).join(' ')}
  >
    {(title || actions) && (
      <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-neutral-100">
        <div>
          {title && <h3 className="text-base font-semibold text-neutral-900">{title}</h3>}
          {subtitle && <p className="text-sm text-neutral-500 mt-0.5">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
      </div>
    )}
    <div className={paddingMap[padding]}>{children}</div>
    {footer && (
      <div className="px-6 py-4 border-t border-neutral-100 bg-neutral-50">
        {footer}
      </div>
    )}
  </div>
);
```

---

## Stat Card (KPI)

```tsx
interface StatCardProps {
  label: string;
  value: string | number;
  change?: { value: string; trend: 'up' | 'down' | 'neutral' };
  icon?: React.ReactNode;
  description?: string;
}

export const StatCard = ({ label, value, change, icon, description }: StatCardProps) => {
  const trendColor = { up: 'text-green-600', down: 'text-red-500', neutral: 'text-neutral-500' };
  const trendBg = { up: 'bg-green-50', down: 'bg-red-50', neutral: 'bg-neutral-100' };

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="text-sm font-medium text-neutral-500">{label}</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1">{value}</p>
          {change && (
            <div className={`inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full text-xs font-medium ${trendColor[change.trend]} ${trendBg[change.trend]}`}>
              {change.trend === 'up' && (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 9V3m0 0L3 6m3-3l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              )}
              {change.trend === 'down' && (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 3v6m0 0L9 6m-3 3L3 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              )}
              {change.value}
            </div>
          )}
          {description && <p className="text-xs text-neutral-400 mt-2">{description}</p>}
        </div>
        {icon && (
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};
```

---

## Callout / Alert Banner (inline)

```tsx
type CalloutVariant = 'info' | 'success' | 'warning' | 'error' | 'neutral';

interface CalloutProps {
  variant?: CalloutVariant;
  title?: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  onDismiss?: () => void;
}

const calloutConfig: Record<CalloutVariant, { bg: string; border: string; title: string; icon: string; defaultIcon: React.ReactNode }> = {
  info: {
    bg: 'bg-blue-50', border: 'border-blue-200',
    title: 'text-blue-800', icon: 'text-blue-500',
    defaultIcon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.25"/><path d="M8 5.5v1M8 8v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  },
  success: {
    bg: 'bg-green-50', border: 'border-green-200',
    title: 'text-green-800', icon: 'text-green-500',
    defaultIcon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.25"/><path d="M5.5 8l2 2 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  },
  warning: {
    bg: 'bg-amber-50', border: 'border-amber-200',
    title: 'text-amber-800', icon: 'text-amber-500',
    defaultIcon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2L14.5 13.5H1.5L8 2z" stroke="currentColor" strokeWidth="1.25"/><path d="M8 7v3M8 11.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  },
  error: {
    bg: 'bg-red-50', border: 'border-red-200',
    title: 'text-red-800', icon: 'text-red-500',
    defaultIcon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.25"/><path d="M6 6l4 4M10 6l-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  },
  neutral: {
    bg: 'bg-neutral-50', border: 'border-neutral-200',
    title: 'text-neutral-800', icon: 'text-neutral-400',
    defaultIcon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.25"/><path d="M8 5.5v1M8 8v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  },
};

export const Callout = ({ variant = 'info', title, children, icon, onDismiss }: CalloutProps) => {
  const cfg = calloutConfig[variant];
  return (
    <div className={`flex gap-3 rounded-lg border p-4 ${cfg.bg} ${cfg.border}`} role="alert">
      <span className={`flex-shrink-0 mt-0.5 ${cfg.icon}`}>{icon || cfg.defaultIcon}</span>
      <div className="flex-1 min-w-0">
        {title && <p className={`text-sm font-semibold mb-1 ${cfg.title}`}>{title}</p>}
        <div className="text-sm text-neutral-700">{children}</div>
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className="flex-shrink-0 text-neutral-400 hover:text-neutral-600 -mt-0.5 -mr-1 p-1 rounded transition-colors">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
        </button>
      )}
    </div>
  );
};
```

---

## Divider

```tsx
interface DividerProps {
  label?: string;
  orientation?: 'horizontal' | 'vertical';
  variant?: 'solid' | 'dashed';
}

export const Divider = ({ label, orientation = 'horizontal', variant = 'solid' }: DividerProps) => {
  if (orientation === 'vertical') {
    return <div className={`w-px self-stretch bg-neutral-200 ${variant === 'dashed' ? 'border-l border-dashed border-neutral-200 bg-transparent' : ''}`} aria-hidden="true" />;
  }

  if (label) {
    return (
      <div className="flex items-center gap-3" aria-hidden="true">
        <div className={`flex-1 h-px bg-neutral-200 ${variant === 'dashed' ? 'border-t border-dashed border-neutral-200 bg-transparent h-0' : ''}`} />
        <span className="text-xs font-medium text-neutral-500 whitespace-nowrap">{label}</span>
        <div className={`flex-1 h-px bg-neutral-200 ${variant === 'dashed' ? 'border-t border-dashed border-neutral-200 bg-transparent h-0' : ''}`} />
      </div>
    );
  }

  return <hr className={`border-0 h-px bg-neutral-200 ${variant === 'dashed' ? 'border-t border-dashed border-neutral-200 bg-transparent h-0' : ''}`} aria-hidden="true" />;
};
```
