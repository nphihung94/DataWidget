# Overlay Components — Base.vn Design System

## Modal / Dialog

Focus-trapped, accessible, backdrop blur. Standard sizes: sm (400px), md (560px), lg (720px), xl (960px), full.

```tsx
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  footer?: React.ReactNode;
  children: React.ReactNode;
  closeOnBackdrop?: boolean;
}

const modalSizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

export const Modal = ({
  open, onClose, title, description, size = 'md',
  footer, children, closeOnBackdrop = true,
}: ModalProps) => {
  React.useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-150"
        onClick={closeOnBackdrop ? onClose : undefined}
        aria-hidden="true"
      />
      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
        className={[
          'relative w-full bg-white rounded-2xl shadow-2xl',
          'animate-in slide-in-from-bottom-4 fade-in duration-150',
          modalSizes[size],
        ].join(' ')}
      >
        {/* Header */}
        {(title || description) && (
          <div className="px-6 pt-6 pb-4 border-b border-neutral-100">
            {title && <h2 id="modal-title" className="text-lg font-semibold text-neutral-900">{title}</h2>}
            {description && <p className="text-sm text-neutral-500 mt-1">{description}</p>}
          </div>
        )}
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
          aria-label="Close dialog"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        {/* Body */}
        <div className="px-6 py-4 max-h-[calc(100vh-200px)] overflow-y-auto">{children}</div>
        {/* Footer */}
        {footer && (
          <div className="px-6 py-4 border-t border-neutral-100 flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
```

---

## Drawer / Slide Panel

```tsx
type DrawerPlacement = 'left' | 'right' | 'bottom';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  placement?: DrawerPlacement;
  size?: string; // CSS width/height value
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const drawerTransforms: Record<DrawerPlacement, { hidden: string; visible: string; dim: string }> = {
  left:   { hidden: '-translate-x-full', visible: 'translate-x-0', dim: 'w-full md:w-80 lg:w-96 h-full left-0 top-0' },
  right:  { hidden: 'translate-x-full',  visible: 'translate-x-0', dim: 'w-full md:w-80 lg:w-96 h-full right-0 top-0' },
  bottom: { hidden: 'translate-y-full',  visible: 'translate-y-0', dim: 'w-full h-auto max-h-[90vh] bottom-0 left-0 right-0' },
};

export const Drawer = ({ open, onClose, title, placement = 'right', size, footer, children }: DrawerProps) => {
  const t = drawerTransforms[placement];
  const roundedClass = placement === 'bottom' ? 'rounded-t-2xl' : placement === 'left' ? 'rounded-r-2xl' : 'rounded-l-2xl';

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        className={[
          `absolute flex flex-col bg-white shadow-2xl ${roundedClass}`,
          `transition-transform duration-300`,
          t.dim,
          open ? t.visible : t.hidden,
        ].join(' ')}
        style={size ? (placement === 'bottom' ? { maxHeight: size } : { width: size }) : undefined}
      >
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 flex-shrink-0">
            <h2 className="text-base font-semibold text-neutral-900">{title}</h2>
            <button onClick={onClose} className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-6 py-4">{children}</div>
        {footer && (
          <div className="px-6 py-4 border-t border-neutral-100 flex-shrink-0">{footer}</div>
        )}
      </div>
    </div>
  );
};
```

---

## Tooltip

```tsx
type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

interface TooltipProps {
  content: React.ReactNode;
  placement?: TooltipPlacement;
  delay?: number;
  children: React.ReactElement;
}

const tooltipPositions: Record<TooltipPlacement, string> = {
  top:    'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left:   'right-full top-1/2 -translate-y-1/2 mr-2',
  right:  'left-full top-1/2 -translate-y-1/2 ml-2',
};

export const Tooltip = ({ content, placement = 'top', children }: TooltipProps) => {
  const [visible, setVisible] = React.useState(false);
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span
          role="tooltip"
          className={[
            'absolute z-50 whitespace-nowrap max-w-xs',
            'bg-neutral-900 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-lg',
            'pointer-events-none',
            tooltipPositions[placement],
          ].join(' ')}
        >
          {content}
        </span>
      )}
    </span>
  );
};
```

---

## Dropdown Menu

```tsx
interface DropdownItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  danger?: boolean;
  dividerAfter?: boolean;
}

interface DropdownProps {
  trigger: React.ReactElement;
  items: DropdownItem[];
  placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
}

export const Dropdown = ({ trigger, items, placement = 'bottom-start' }: DropdownProps) => {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const posClass = {
    'bottom-start': 'top-full left-0 mt-1',
    'bottom-end':   'top-full right-0 mt-1',
    'top-start':    'bottom-full left-0 mb-1',
    'top-end':      'bottom-full right-0 mb-1',
  }[placement];

  return (
    <div ref={ref} className="relative inline-flex">
      {React.cloneElement(trigger, { onClick: () => setOpen(v => !v) })}
      {open && (
        <div className={`absolute z-50 min-w-[160px] bg-white border border-neutral-200 rounded-xl shadow-lg py-1 ${posClass}`}>
          {items.map((item, i) => (
            <React.Fragment key={item.id}>
              <button
                disabled={item.disabled}
                onClick={() => { item.onClick?.(); setOpen(false); }}
                className={[
                  'w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors',
                  item.danger ? 'text-red-600 hover:bg-red-50' : 'text-neutral-700 hover:bg-neutral-50',
                  item.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
                ].join(' ')}
              >
                {item.icon && <span className="flex-shrink-0 w-4 h-4">{item.icon}</span>}
                {item.label}
              </button>
              {item.dividerAfter && <div className="my-1 border-t border-neutral-100" />}
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};
```
