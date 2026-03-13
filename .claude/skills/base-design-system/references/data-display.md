# Data Display — Base.vn Design System

## Table

Accessible, sortable, with row actions and selection.

```tsx
interface TableColumn<T> {
  key: keyof T | string;
  title: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  render?: (value: unknown, row: T, index: number) => React.ReactNode;
}

interface TableProps<T extends { id: string | number }> {
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;
  selectable?: boolean;
  selectedIds?: (string | number)[];
  onSelect?: (ids: (string | number)[]) => void;
  onSort?: (key: string, dir: 'asc' | 'desc') => void;
  sortKey?: string;
  sortDir?: 'asc' | 'desc';
  emptyMessage?: string;
  stickyHeader?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const cellPadding = { sm: 'px-4 py-2', md: 'px-4 py-3', lg: 'px-6 py-4' };
const textSize = { sm: 'text-xs', md: 'text-sm', lg: 'text-sm' };

export function Table<T extends { id: string | number }>({
  columns, data, loading, selectable, selectedIds = [], onSelect,
  onSort, sortKey, sortDir, emptyMessage = 'No data', stickyHeader, size = 'md',
}: TableProps<T>) {
  const allSelected = data.length > 0 && data.every(r => selectedIds.includes(r.id));
  const someSelected = selectedIds.length > 0 && !allSelected;

  const toggleAll = () => {
    if (allSelected) onSelect?.([]);
    else onSelect?.(data.map(r => r.id));
  };

  const toggleRow = (id: string | number) => {
    if (selectedIds.includes(id)) onSelect?.(selectedIds.filter(x => x !== id));
    else onSelect?.([...selectedIds, id]);
  };

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-neutral-200">
      <table className="w-full border-collapse">
        <thead className={stickyHeader ? 'sticky top-0 z-10' : ''}>
          <tr className="bg-neutral-50 border-b border-neutral-200">
            {selectable && (
              <th className={`${cellPadding[size]} w-10`}>
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={el => { if (el) el.indeterminate = someSelected; }}
                  onChange={toggleAll}
                  className="rounded border-neutral-300 text-blue-500 focus:ring-blue-500"
                />
              </th>
            )}
            {columns.map(col => (
              <th
                key={String(col.key)}
                className={[
                  `${cellPadding[size]} ${textSize[size]} font-semibold text-neutral-600`,
                  `text-${col.align || 'left'}`,
                  col.sortable ? 'cursor-pointer hover:text-neutral-900 select-none' : '',
                ].join(' ')}
                style={{ width: col.width }}
                onClick={() => col.sortable && onSort?.(String(col.key), sortKey === col.key && sortDir === 'asc' ? 'desc' : 'asc')}
              >
                <div className={`inline-flex items-center gap-1.5 ${col.align === 'right' ? 'flex-row-reverse' : ''}`}>
                  {col.title}
                  {col.sortable && (
                    <span className={`transition-colors ${sortKey === col.key ? 'text-blue-500' : 'text-neutral-300'}`}>
                      {sortKey === col.key && sortDir === 'desc'
                        ? <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 2v8M6 10l-3-3m3 3l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        : <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 10V2M6 2L3 5m3-3l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      }
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="bg-white">
                {selectable && <td className={cellPadding[size]}><div className="w-4 h-4 bg-neutral-200 rounded animate-pulse" /></td>}
                {columns.map(col => (
                  <td key={String(col.key)} className={cellPadding[size]}>
                    <div className="h-4 bg-neutral-200 rounded animate-pulse" style={{ width: `${40 + Math.random() * 40}%` }} />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (selectable ? 1 : 0)} className="py-12 text-center text-sm text-neutral-400">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => {
              const isSelected = selectedIds.includes(row.id);
              return (
                <tr
                  key={row.id}
                  className={`bg-white hover:bg-neutral-50 transition-colors ${isSelected ? 'bg-blue-50' : ''}`}
                >
                  {selectable && (
                    <td className={cellPadding[size]}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleRow(row.id)}
                        className="rounded border-neutral-300 text-blue-500 focus:ring-blue-500"
                      />
                    </td>
                  )}
                  {columns.map(col => {
                    const val = (row as Record<string, unknown>)[String(col.key)];
                    return (
                      <td
                        key={String(col.key)}
                        className={`${cellPadding[size]} ${textSize[size]} text-neutral-700 text-${col.align || 'left'}`}
                      >
                        {col.render ? col.render(val, row, rowIndex) : String(val ?? '')}
                      </td>
                    );
                  })}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
```

---

## Avatar

```tsx
type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
type AvatarShape = 'circle' | 'rounded';

interface AvatarProps {
  src?: string;
  name?: string;
  size?: AvatarSize;
  shape?: AvatarShape;
  online?: boolean;
  className?: string;
}

const avatarSizes: Record<AvatarSize, { box: string; text: string; indicator: string }> = {
  xs:  { box: 'w-6 h-6',   text: 'text-[9px]',  indicator: 'w-1.5 h-1.5' },
  sm:  { box: 'w-8 h-8',   text: 'text-xs',     indicator: 'w-2 h-2' },
  md:  { box: 'w-10 h-10', text: 'text-sm',     indicator: 'w-2.5 h-2.5' },
  lg:  { box: 'w-12 h-12', text: 'text-base',   indicator: 'w-3 h-3' },
  xl:  { box: 'w-16 h-16', text: 'text-xl',     indicator: 'w-3.5 h-3.5' },
  '2xl': { box: 'w-20 h-20', text: 'text-2xl',  indicator: 'w-4 h-4' },
};

const avatarColors = [
  'bg-blue-100 text-blue-700', 'bg-purple-100 text-purple-700',
  'bg-green-100 text-green-700', 'bg-amber-100 text-amber-700',
  'bg-red-100 text-red-700', 'bg-teal-100 text-teal-700',
];

const getInitials = (name: string) => name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
const getColor = (name: string) => avatarColors[name.charCodeAt(0) % avatarColors.length];

export const Avatar = ({ src, name, size = 'md', shape = 'circle', online, className = '' }: AvatarProps) => {
  const s = avatarSizes[size];
  const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-lg';

  return (
    <div className={`relative inline-flex flex-shrink-0 ${className}`}>
      {src ? (
        <img src={src} alt={name} className={`${s.box} ${shapeClass} object-cover`} />
      ) : (
        <div className={[
          `${s.box} ${shapeClass} flex items-center justify-center font-semibold`,
          name ? getColor(name) : 'bg-neutral-200 text-neutral-500',
          s.text,
        ].join(' ')}>
          {name ? getInitials(name) : (
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-1/2 h-1/2">
              <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
            </svg>
          )}
        </div>
      )}
      {online !== undefined && (
        <span className={[
          `absolute bottom-0 right-0 ${s.indicator} rounded-full border-2 border-white`,
          online ? 'bg-green-500' : 'bg-neutral-400',
        ].join(' ')} />
      )}
    </div>
  );
};

export const AvatarGroup = ({ avatars, max = 4, size = 'md' }: { avatars: AvatarProps[]; max?: number; size?: AvatarSize }) => {
  const visible = avatars.slice(0, max);
  const excess = avatars.length - max;
  const s = avatarSizes[size];

  return (
    <div className="flex items-center -space-x-2">
      {visible.map((a, i) => (
        <div key={i} className="ring-2 ring-white rounded-full">
          <Avatar {...a} size={size} />
        </div>
      ))}
      {excess > 0 && (
        <div className={`${s.box} rounded-full bg-neutral-200 border-2 border-white flex items-center justify-center ${s.text} font-semibold text-neutral-600`}>
          +{excess}
        </div>
      )}
    </div>
  );
};
```

---

## Empty State

```tsx
interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export const EmptyState = ({ title, description, icon, action, size = 'md' }: EmptyStateProps) => {
  const sizeClasses = {
    sm: { wrapper: 'py-8', icon: 'w-10 h-10', title: 'text-sm', desc: 'text-xs' },
    md: { wrapper: 'py-12', icon: 'w-14 h-14', title: 'text-base', desc: 'text-sm' },
    lg: { wrapper: 'py-16', icon: 'w-20 h-20', title: 'text-lg', desc: 'text-base' },
  }[size];

  return (
    <div className={`flex flex-col items-center text-center ${sizeClasses.wrapper} px-6`}>
      {icon ? (
        <div className={`${sizeClasses.icon} text-neutral-300 mb-4 flex items-center justify-center`}>{icon}</div>
      ) : (
        <div className={`${sizeClasses.icon} bg-neutral-100 rounded-2xl flex items-center justify-center mb-4`}>
          <svg viewBox="0 0 40 40" fill="none" className="w-1/2 h-1/2 text-neutral-300">
            <path d="M20 8C13.4 8 8 13.4 8 20s5.4 12 12 12 12-5.4 12-12S26.6 8 20 8zm0 6a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm0 18a9 9 0 0 1-7.7-4.3c.1-2.6 5.1-4 7.7-4s7.6 1.4 7.7 4A9 9 0 0 1 20 32z" fill="currentColor"/>
          </svg>
        </div>
      )}
      <h3 className={`font-semibold text-neutral-800 ${sizeClasses.title}`}>{title}</h3>
      {description && <p className={`text-neutral-500 mt-1.5 max-w-sm ${sizeClasses.desc}`}>{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};
```
