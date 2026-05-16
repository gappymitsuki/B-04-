import type { OfferStatus } from '@/lib/types/offer';
import { cn } from '@/lib/utils/cn';

const LABELS: Record<OfferStatus, string> = {
  draft: '下書き',
  active: '公開中',
  paused: '一時停止',
  archived: 'アーカイブ',
};

const STYLES: Record<OfferStatus, string> = {
  draft: 'bg-surface-elevated text-text-secondary',
  active: 'bg-success-soft text-success',
  paused: 'bg-warning-soft text-warning',
  archived: 'bg-surface-elevated text-text-tertiary',
};

export function OfferStatusBadge({ status }: { status: OfferStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium',
        STYLES[status],
      )}
    >
      <span
        aria-hidden
        className={cn(
          'mr-1.5 h-1.5 w-1.5 rounded-full',
          status === 'active'
            ? 'bg-success'
            : status === 'paused'
              ? 'bg-warning'
              : 'bg-text-tertiary',
        )}
      />
      {LABELS[status]}
    </span>
  );
}
