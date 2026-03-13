# Navigation — Base.vn Design System

## Topbar / Header

Sticky header, 64px height, z-index: 100

```tsx
interface TopbarProps {
  logo: React.ReactNode;
  nav?: React.ReactNode;
  actions?: React.ReactNode;
}

export const Topbar = ({ logo, nav, actions }: TopbarProps) => (
  <header className="sticky top-0 z-50 w-full h-16 bg-white border-b border-neutral-200 shadow-xs">
    <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between gap-8">
      <div className="flex items-center gap-6 flex-shrink-0">{logo}</div>
      {nav && <nav className="flex-1 flex items-center gap-1">{nav}</nav>}
      {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
    </div>
  </header>
);
```

---

## Sidebar

320px width on desktop, collapses to 64px (icon-only) mode.

```tsx
interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  badge?: string | number;
  children?: SidebarItem[];
}

interface SidebarProps {
  items: SidebarItem[];
  activeId?: string;
  collapsed?: boolean;
  onToggle?: () => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

export const Sidebar = ({ items, activeId, collapsed, header, footer }: SidebarProps) => (
  <aside
    className={[
      'flex flex-col bg-white border-r border-neutral-200 h-full transition-all duration-200',
      collapsed ? 'w-16' : 'w-64',
    ].join(' ')}
  >
    {header && (
      <div className={`h-16 flex items-center border-b border-neutral-200 ${collapsed ? 'justify-center px-4' : 'px-4'}`}>
        {header}
      </div>
    )}
    <nav className="flex-1 overflow-y-auto py-4 px-2 flex flex-col gap-0.5">
      {items.map(item => (
        <SidebarNavItem
          key={item.id}
          item={item}
          active={activeId === item.id}
          collapsed={collapsed}
        />
      ))}
    </nav>
    {footer && (
      <div className={`p-4 border-t border-neutral-200`}>{footer}</div>
    )}
  </aside>
);

const SidebarNavItem = ({
  item, active, collapsed,
}: {
  item: SidebarItem; active: boolean; collapsed?: boolean;
}) => (
  <a
    href={item.href || '#'}
    className={[
      'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150',
      'focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 outline-none',
      active
        ? 'bg-blue-50 text-blue-700'
        : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900',
      collapsed ? 'justify-center' : '',
    ].join(' ')}
    aria-current={active ? 'page' : undefined}
    title={collapsed ? item.label : undefined}
  >
    <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center">{item.icon}</span>
    {!collapsed && (
      <>
        <span className="flex-1 truncate">{item.label}</span>
        {item.badge !== undefined && (
          <span className="flex-shrink-0 min-w-[20px] h-5 px-1.5 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold flex items-center justify-center">
            {item.badge}
          </span>
        )}
      </>
    )}
  </a>
);
```

---

## Tabs

```tsx
type TabVariant = 'line' | 'pill' | 'enclosed';

interface Tab { id: string; label: string; icon?: React.ReactNode; badge?: string | number; disabled?: boolean; }

interface TabsProps {
  tabs: Tab[];
  activeId: string;
  onChange: (id: string) => void;
  variant?: TabVariant;
  size?: 'sm' | 'md' | 'lg';
}

export const Tabs = ({ tabs, activeId, onChange, variant = 'line', size = 'md' }: TabsProps) => {
  const sizeClasses = { sm: 'text-xs px-3 py-1.5 gap-1.5', md: 'text-sm px-4 py-2 gap-2', lg: 'text-base px-5 py-2.5 gap-2.5' };
  const sc = sizeClasses[size];

  const wrapperClasses = {
    line: 'border-b border-neutral-200 gap-0',
    pill: 'bg-neutral-100 p-1 rounded-xl gap-1',
    enclosed: 'border border-neutral-200 rounded-t-lg gap-0 bg-neutral-50',
  };

  return (
    <div className={`flex items-center ${wrapperClasses[variant]}`} role="tablist">
      {tabs.map(tab => {
        const isActive = tab.id === activeId;
        const baseClasses = `inline-flex items-center font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset whitespace-nowrap cursor-pointer select-none ${sc}`;

        const activeClasses = {
          line: 'text-blue-600 border-b-2 border-blue-600 -mb-px',
          pill: 'bg-white text-neutral-900 shadow-sm rounded-lg',
          enclosed: 'text-neutral-900 bg-white border-b border-b-white -mb-px',
        };

        const inactiveClasses = {
          line: 'text-neutral-500 hover:text-neutral-700 border-b-2 border-transparent -mb-px',
          pill: 'text-neutral-500 hover:text-neutral-700 rounded-lg',
          enclosed: 'text-neutral-500 hover:text-neutral-700',
        };

        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            disabled={tab.disabled}
            onClick={() => !tab.disabled && onChange(tab.id)}
            className={[
              baseClasses,
              isActive ? activeClasses[variant] : inactiveClasses[variant],
              tab.disabled ? 'opacity-50 cursor-not-allowed' : '',
            ].join(' ')}
          >
            {tab.icon && <span>{tab.icon}</span>}
            {tab.label}
            {tab.badge !== undefined && (
              <span className="ml-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-neutral-200 text-neutral-600 text-xs flex items-center justify-center">
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
```

---

## Breadcrumb

```tsx
interface BreadcrumbItem { label: string; href?: string; icon?: React.ReactNode; }

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  separator?: 'slash' | 'chevron';
}

const ChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Breadcrumb = ({ items, separator = 'chevron' }: BreadcrumbProps) => (
  <nav aria-label="Breadcrumb">
    <ol className="flex items-center gap-1.5 flex-wrap">
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && (
              <span className="text-neutral-400 flex-shrink-0">
                {separator === 'chevron' ? <ChevronRight /> : <span className="text-xs">/</span>}
              </span>
            )}
            {isLast ? (
              <span className="text-sm font-medium text-neutral-900 flex items-center gap-1">
                {item.icon}{item.label}
              </span>
            ) : (
              <a href={item.href || '#'} className="text-sm text-neutral-500 hover:text-neutral-700 flex items-center gap-1 transition-colors">
                {item.icon}{item.label}
              </a>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);
```

---

## Pagination

```tsx
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  siblingCount?: number;
  showFirstLast?: boolean;
}

export const Pagination = ({ currentPage, totalPages, onPageChange, siblingCount = 1, showFirstLast = true }: PaginationProps) => {
  const pages = React.useMemo(() => {
    const range = (start: number, end: number) =>
      Array.from({ length: end - start + 1 }, (_, i) => start + i);

    const totalPageNumbers = siblingCount * 2 + 5;
    if (totalPages <= totalPageNumbers) return range(1, totalPages);

    const leftSibling = Math.max(currentPage - siblingCount, 1);
    const rightSibling = Math.min(currentPage + siblingCount, totalPages);
    const showLeftDots = leftSibling > 2;
    const showRightDots = rightSibling < totalPages - 2;

    if (!showLeftDots && showRightDots) return [...range(1, 3 + 2 * siblingCount), '...', totalPages];
    if (showLeftDots && !showRightDots) return [1, '...', ...range(totalPages - (3 + 2 * siblingCount) + 1, totalPages)];
    return [1, '...', ...range(leftSibling, rightSibling), '...', totalPages];
  }, [currentPage, totalPages, siblingCount]);

  const btnBase = 'flex items-center justify-center w-9 h-9 rounded-lg text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-blue-500';

  return (
    <nav aria-label="Pagination" className="flex items-center gap-1">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`${btnBase} text-neutral-600 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed`}
        aria-label="Previous page"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {pages.map((page, i) =>
        page === '...'
          ? <span key={`dots-${i}`} className="w-9 h-9 flex items-center justify-center text-neutral-400 text-sm">…</span>
          : <button
              key={page}
              onClick={() => onPageChange(page as number)}
              aria-current={page === currentPage ? 'page' : undefined}
              className={[
                btnBase,
                page === currentPage
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'text-neutral-600 hover:bg-neutral-100',
              ].join(' ')}
            >{page}</button>
      )}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`${btnBase} text-neutral-600 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed`}
        aria-label="Next page"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </nav>
  );
};
```
