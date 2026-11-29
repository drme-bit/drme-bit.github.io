import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export type SuggestionItem = {
  id: string;
  label: string;
  value?: string;
  icon?: ReactNode;
  className?: string;
};

export type SuggestionsProps = {
  items: SuggestionItem[];
  onSelect: (item: SuggestionItem) => void;
  disabled?: boolean;
  className?: string;
  itemClassName?: string;
};

export function Suggestions({
  items,
  onSelect,
  disabled,
  className,
  itemClassName,
}: SuggestionsProps) {
  if (items.length === 0) return null;

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          disabled={disabled}
          title={item.value ?? item.label}
          aria-label={item.value ?? item.label}
          onClick={() => onSelect(item)}
          className={cn(
            'inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 text-[0.76rem] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--glass-hover)] hover:text-[var(--text)] disabled:pointer-events-none disabled:opacity-50',
            itemClassName,
            item.className,
          )}
        >
          {item.icon && <span className="inline-flex shrink-0">{item.icon}</span>}
          {item.label}
        </button>
      ))}
    </div>
  );
}
