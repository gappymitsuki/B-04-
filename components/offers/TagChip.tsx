'use client';

import { Check } from 'lucide-react';
import type { Tag } from '@/lib/types/offer';
import { cn } from '@/lib/utils/cn';

type Props = {
  tag: Tag;
  selected: boolean;
  matchCount?: number;
  onToggle?: (id: string) => void;
  readOnly?: boolean;
};

export function TagChip({ tag, selected, matchCount, onToggle, readOnly }: Props) {
  if (readOnly) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
          selected
            ? 'border-accent/30 bg-accent-soft text-text-primary'
            : 'border-border bg-surface text-text-secondary',
        )}
      >
        {tag.label}
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={() => onToggle?.(tag.id)}
      aria-pressed={selected}
      className={cn(
        'group inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-all duration-150',
        selected
          ? 'border-accent/40 bg-accent-soft text-text-primary shadow-[inset_0_0_0_1px_var(--accent-soft)]'
          : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary',
      )}
    >
      {selected && <Check className="h-3 w-3 text-accent" strokeWidth={2.5} />}
      <span>{tag.label}</span>
      {typeof matchCount === 'number' && (
        <span
          className={cn(
            'ml-0.5 tabular-nums text-[10px] font-normal',
            selected ? 'text-accent' : 'text-text-tertiary',
          )}
        >
          {matchCount}
        </span>
      )}
    </button>
  );
}
