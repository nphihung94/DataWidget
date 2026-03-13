# Buttons — Base.vn Design System

## Variants

| Variant    | Use case                                   |
|------------|---------------------------------------------|
| `primary`  | Main CTA, one per screen                   |
| `secondary`| Secondary actions, outline style           |
| `ghost`    | Tertiary/subtle actions, no background     |
| `danger`   | Destructive actions (delete, remove)       |
| `link`     | Inline text actions                        |

## Sizes

| Size | Height | Padding H | Font Size | Icon Size |
|------|--------|-----------|-----------|-----------|
| `xs` | 28px   | 10px      | 12px      | 14px      |
| `sm` | 32px   | 12px      | 13px      | 16px      |
| `md` | 40px   | 16px      | 14px      | 16px      |
| `lg` | 48px   | 20px      | 16px      | 20px      |
| `xl` | 56px   | 24px      | 18px      | 20px      |

## States

Every button must implement: `default`, `hover`, `active`, `focus`, `disabled`, `loading`

## Full React Implementation

```tsx
import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const sizeStyles: Record<ButtonSize, string> = {
  xs: 'h-7 px-2.5 text-xs gap-1',
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-5 text-base gap-2',
  xl: 'h-14 px-6 text-lg gap-2.5',
};

const variantStyles: Record<ButtonVariant, string> = {
  primary: [
    'bg-blue-500 text-white border border-blue-500',
    'hover:bg-blue-600 hover:border-blue-600',
    'active:bg-blue-700',
    'focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
    'disabled:bg-neutral-200 disabled:border-neutral-200 disabled:text-neutral-400',
  ].join(' '),
  secondary: [
    'bg-white text-neutral-800 border border-neutral-300',
    'hover:bg-neutral-50 hover:border-neutral-400',
    'active:bg-neutral-100',
    'focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
    'disabled:bg-white disabled:border-neutral-200 disabled:text-neutral-400',
  ].join(' '),
  ghost: [
    'bg-transparent text-neutral-700 border border-transparent',
    'hover:bg-neutral-100',
    'active:bg-neutral-200',
    'focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
    'disabled:text-neutral-400',
  ].join(' '),
  danger: [
    'bg-red-500 text-white border border-red-500',
    'hover:bg-red-600 hover:border-red-600',
    'active:bg-red-700',
    'focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2',
    'disabled:bg-neutral-200 disabled:border-neutral-200 disabled:text-neutral-400',
  ].join(' '),
  link: [
    'bg-transparent text-blue-600 border border-transparent underline-offset-2',
    'hover:underline hover:text-blue-700',
    'active:text-blue-800',
    'focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
    'disabled:text-neutral-400',
  ].join(' '),
};

const Spinner = ({ size }: { size: ButtonSize }) => {
  const s = size === 'xs' || size === 'sm' ? 14 : size === 'xl' ? 20 : 16;
  return (
    <svg width={s} height={s} viewBox="0 0 16 16" fill="none" className="animate-spin">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeOpacity="0.25" />
      <path d="M14 8a6 6 0 0 1-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      children,
      className = '',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={[
          'inline-flex items-center justify-center font-medium rounded-lg',
          'transition-colors duration-150 select-none whitespace-nowrap',
          'outline-none focus-visible:outline-none',
          sizeStyles[size],
          variantStyles[variant],
          fullWidth ? 'w-full' : '',
          isDisabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        {loading ? <Spinner size={size} /> : leftIcon}
        <span>{children}</span>
        {!loading && rightIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';
```

## Icon Button (square, no label)

```tsx
interface IconButtonProps extends Omit<ButtonProps, 'leftIcon' | 'rightIcon' | 'children'> {
  icon: React.ReactNode;
  'aria-label': string;
}

const iconSizeStyles: Record<ButtonSize, string> = {
  xs: 'w-7 h-7',
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-12 h-12',
  xl: 'w-14 h-14',
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ icon, size = 'md', variant = 'ghost', className = '', ...props }, ref) => (
    <Button
      ref={ref}
      size={size}
      variant={variant}
      className={`!p-0 ${iconSizeStyles[size]} ${className}`}
      {...props}
    >
      {icon}
    </Button>
  )
);
```

## Button Group

```tsx
export const ButtonGroup = ({ children }: { children: React.ReactNode }) => (
  <div className="inline-flex [&>button]:rounded-none [&>button:first-child]:rounded-l-lg [&>button:last-child]:rounded-r-lg [&>button:not(:last-child)]:border-r-0">
    {children}
  </div>
);
```
