# Form Controls — Base.vn Design System

## Input

### Anatomy
`Label` → `Input wrapper [prefix | input | suffix | clear/password toggle]` → `Helper text / Error message`

### Sizes

| Size | Height | Font   | Padding H | Border radius |
|------|--------|--------|-----------|---------------|
| `sm` | 32px   | 13px   | 12px      | 6px           |
| `md` | 40px   | 14px   | 14px      | 8px           |
| `lg` | 48px   | 16px   | 16px      | 8px           |

### States: `default`, `hover`, `focus`, `error`, `disabled`, `readonly`

### React Implementation

```tsx
import React from 'react';

type InputSize = 'sm' | 'md' | 'lg';
type InputStatus = 'default' | 'error' | 'success' | 'warning';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  size?: InputSize;
  status?: InputStatus;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  required?: boolean;
  optional?: boolean;
}

const sizeClasses: Record<InputSize, { wrapper: string; input: string; text: string }> = {
  sm: { wrapper: 'h-8 rounded-md px-3', input: 'text-xs', text: 'text-xs' },
  md: { wrapper: 'h-10 rounded-lg px-3.5', input: 'text-sm', text: 'text-sm' },
  lg: { wrapper: 'h-12 rounded-lg px-4', input: 'text-base', text: 'text-sm' },
};

const statusClasses: Record<InputStatus, string> = {
  default: 'border-neutral-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20',
  error:   'border-red-400 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-500/20',
  success: 'border-green-400 focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-500/20',
  warning: 'border-amber-400 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20',
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({
    label,
    helperText,
    errorMessage,
    size = 'md',
    status: statusProp,
    prefix,
    suffix,
    required,
    optional,
    disabled,
    className = '',
    id,
    ...props
  }, ref) => {
    const inputId = id || React.useId();
    const status = errorMessage ? 'error' : (statusProp || 'default');
    const sc = sizeClasses[size];

    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        {label && (
          <label htmlFor={inputId} className={`${sc.text} font-medium text-neutral-700`}>
            {label}
            {required && <span className="text-red-500 ml-0.5">*</span>}
            {optional && <span className="text-neutral-400 ml-1 font-normal">(optional)</span>}
          </label>
        )}
        <div
          className={[
            'flex items-center gap-2 bg-white border transition-all duration-150',
            sc.wrapper,
            statusClasses[status],
            disabled ? 'bg-neutral-50 cursor-not-allowed opacity-60' : '',
          ].filter(Boolean).join(' ')}
        >
          {prefix && <span className="text-neutral-400 flex-shrink-0">{prefix}</span>}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={!!errorMessage}
            aria-describedby={errorMessage ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
            className={[
              'flex-1 bg-transparent outline-none placeholder:text-neutral-400',
              'text-neutral-900 disabled:cursor-not-allowed',
              sc.input,
            ].join(' ')}
            {...props}
          />
          {suffix && <span className="text-neutral-400 flex-shrink-0">{suffix}</span>}
        </div>
        {errorMessage && (
          <p id={`${inputId}-error`} className="text-xs text-red-500 flex items-center gap-1">
            {errorMessage}
          </p>
        )}
        {!errorMessage && helperText && (
          <p id={`${inputId}-helper`} className="text-xs text-neutral-500">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
```

---

## Textarea

```tsx
interface TextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  status?: InputStatus;
  resize?: 'none' | 'y' | 'both';
  showCount?: boolean;
  maxLength?: number;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({
    label, helperText, errorMessage, status: statusProp,
    resize = 'y', showCount, maxLength, value, className = '', id, ...props
  }, ref) => {
    const textareaId = id || React.useId();
    const status = errorMessage ? 'error' : (statusProp || 'default');
    const charCount = typeof value === 'string' ? value.length : 0;

    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        {label && (
          <label htmlFor={textareaId} className="text-sm font-medium text-neutral-700">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          maxLength={maxLength}
          value={value}
          aria-invalid={!!errorMessage}
          className={[
            'w-full rounded-lg border px-3.5 py-2.5 text-sm text-neutral-900',
            'placeholder:text-neutral-400 bg-white outline-none',
            'transition-all duration-150',
            statusClasses[status],
            resize === 'none' ? 'resize-none' : resize === 'y' ? 'resize-y' : 'resize',
            props.disabled ? 'bg-neutral-50 cursor-not-allowed opacity-60' : '',
          ].filter(Boolean).join(' ')}
          {...props}
        />
        <div className="flex justify-between items-center">
          {errorMessage
            ? <p className="text-xs text-red-500">{errorMessage}</p>
            : helperText
            ? <p className="text-xs text-neutral-500">{helperText}</p>
            : <span />
          }
          {showCount && (
            <span className="text-xs text-neutral-400">
              {charCount}{maxLength && `/${maxLength}`}
            </span>
          )}
        </div>
      </div>
    );
  }
);
```

---

## Select

```tsx
interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  size?: InputSize;
  placeholder?: string;
  options: { value: string; label: string; disabled?: boolean }[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, helperText, errorMessage, size = 'md', options, placeholder, className = '', id, ...props }, ref) => {
    const selectId = id || React.useId();
    const sc = sizeClasses[size];
    const status = errorMessage ? 'error' : 'default';

    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        {label && (
          <label htmlFor={selectId} className={`${sc.text} font-medium text-neutral-700`}>
            {label}
          </label>
        )}
        <div className={`relative flex items-center ${sc.wrapper} border bg-white ${statusClasses[status]} ${props.disabled ? 'opacity-60' : ''}`}>
          <select
            ref={ref}
            id={selectId}
            className={`w-full bg-transparent outline-none appearance-none pr-8 ${sc.input} text-neutral-900`}
            {...props}
          >
            {placeholder && <option value="" disabled>{placeholder}</option>}
            {options.map(opt => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </select>
          {/* Chevron Down icon */}
          <svg className="absolute right-3 pointer-events-none text-neutral-500" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        {errorMessage && <p className="text-xs text-red-500">{errorMessage}</p>}
        {!errorMessage && helperText && <p className="text-xs text-neutral-500">{helperText}</p>}
      </div>
    );
  }
);
```

---

## Checkbox

```tsx
interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string;
  description?: string;
  indeterminate?: boolean;
  size?: 'sm' | 'md';
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, indeterminate, size = 'md', className = '', id, ...props }, ref) => {
    const checkId = id || React.useId();
    const boxSize = size === 'sm' ? 'w-4 h-4' : 'w-[18px] h-[18px]';
    const textSize = size === 'sm' ? 'text-xs' : 'text-sm';

    React.useEffect(() => {
      if (ref && 'current' in ref && ref.current) {
        ref.current.indeterminate = !!indeterminate;
      }
    }, [indeterminate, ref]);

    return (
      <label htmlFor={checkId} className={`inline-flex items-start gap-2.5 cursor-pointer select-none group ${className}`}>
        <div className="relative flex-shrink-0 mt-px">
          <input
            ref={ref}
            type="checkbox"
            id={checkId}
            className="sr-only peer"
            {...props}
          />
          <div className={[
            `${boxSize} flex items-center justify-center rounded border-2 transition-all`,
            'border-neutral-300 bg-white',
            'peer-checked:bg-blue-500 peer-checked:border-blue-500',
            'peer-indeterminate:bg-blue-500 peer-indeterminate:border-blue-500',
            'peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2',
            'peer-disabled:opacity-50 peer-disabled:cursor-not-allowed',
            'group-hover:peer-not-checked:border-neutral-400',
          ].join(' ')}>
            {/* Check icon */}
            <svg className="text-white hidden peer-checked:block" width="10" height="8" viewBox="0 0 10 8" fill="none">
              <path d="M1 4L3.5 6.5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
        {(label || description) && (
          <div>
            {label && <p className={`${textSize} font-medium text-neutral-800 leading-5`}>{label}</p>}
            {description && <p className={`text-xs text-neutral-500 mt-0.5`}>{description}</p>}
          </div>
        )}
      </label>
    );
  }
);
```

---

## Toggle (Switch)

```tsx
interface ToggleProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Toggle = ({ label, size = 'md', className = '', id, ...props }: ToggleProps) => {
  const toggleId = id || React.useId();
  const sizes = {
    sm: { track: 'w-8 h-4', thumb: 'w-3 h-3', translate: 'translate-x-4' },
    md: { track: 'w-10 h-5', thumb: 'w-4 h-4', translate: 'translate-x-5' },
    lg: { track: 'w-12 h-6', thumb: 'w-5 h-5', translate: 'translate-x-6' },
  };
  const s = sizes[size];

  return (
    <label htmlFor={toggleId} className={`inline-flex items-center gap-2 cursor-pointer select-none ${className}`}>
      <div className="relative">
        <input type="checkbox" id={toggleId} className="sr-only peer" {...props} />
        <div className={`${s.track} rounded-full bg-neutral-300 peer-checked:bg-blue-500 transition-colors duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2 peer-disabled:opacity-50`} />
        <div className={`absolute left-0.5 top-0.5 ${s.thumb} rounded-full bg-white shadow-sm transition-transform duration-200 peer-checked:${s.translate}`} />
      </div>
      {label && <span className="text-sm font-medium text-neutral-700">{label}</span>}
    </label>
  );
};
```

---

## Radio Group

```tsx
interface RadioOption { value: string; label: string; description?: string; disabled?: boolean; }

interface RadioGroupProps {
  name: string;
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  layout?: 'vertical' | 'horizontal';
  size?: 'sm' | 'md';
}

export const RadioGroup = ({ name, options, value, onChange, label, layout = 'vertical', size = 'md' }: RadioGroupProps) => {
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm';
  const dotSize = size === 'sm' ? 'w-4 h-4' : 'w-[18px] h-[18px]';

  return (
    <fieldset>
      {label && <legend className="text-sm font-medium text-neutral-700 mb-2">{label}</legend>}
      <div className={`flex ${layout === 'vertical' ? 'flex-col gap-2' : 'flex-row gap-4 flex-wrap'}`}>
        {options.map(opt => (
          <label key={opt.value} className={`inline-flex items-start gap-2.5 cursor-pointer select-none group ${opt.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
            <div className="relative flex-shrink-0 mt-px">
              <input
                type="radio"
                name={name}
                value={opt.value}
                checked={value === opt.value}
                disabled={opt.disabled}
                onChange={() => onChange?.(opt.value)}
                className="sr-only peer"
              />
              <div className={`${dotSize} flex items-center justify-center rounded-full border-2 transition-all border-neutral-300 bg-white peer-checked:border-blue-500 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2 group-hover:peer-not-checked:border-neutral-400`}>
                <div className="w-2 h-2 rounded-full bg-blue-500 scale-0 peer-checked:scale-100 transition-transform" />
              </div>
            </div>
            <div>
              <p className={`${textSize} font-medium text-neutral-800 leading-5`}>{opt.label}</p>
              {opt.description && <p className="text-xs text-neutral-500 mt-0.5">{opt.description}</p>}
            </div>
          </label>
        ))}
      </div>
    </fieldset>
  );
};
```
