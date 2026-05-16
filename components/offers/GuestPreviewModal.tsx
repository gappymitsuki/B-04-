'use client';

import { useEffect } from 'react';
import { X, Smartphone } from 'lucide-react';
import type { NewOfferInput } from '@/lib/data/store';
import type { Offer } from '@/lib/types/offer';
import { formatJPY } from '@/lib/utils/cn';

type Props = {
  offer: NewOfferInput | Offer;
  onClose: () => void;
};

export function GuestPreviewModal({ offer, onClose }: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ゲスト側プレビュー"
      className="fixed inset-0 z-50 flex items-center justify-center px-4 animate-fade-in"
    >
      <div
        className="absolute inset-0 bg-text-primary/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-lg animate-fade-up">
        <header className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            <Smartphone className="h-3.5 w-3.5 text-accent" />
            ゲスト側でこう表示されます
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-text-tertiary hover:bg-surface-elevated hover:text-text-primary"
            aria-label="閉じる"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto bg-surface-elevated p-6">
          <div className="mx-auto w-[320px] overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
            <div className="relative aspect-[4/3] w-full bg-surface-elevated">
              {offer.main_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={offer.main_image_url}
                  alt=""
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-3xl text-text-tertiary">
                  ✨
                </div>
              )}
            </div>
            <div className="px-5 py-5">
              {offer.subtitle && (
                <p className="mb-1 text-[11px] uppercase tracking-[0.14em] text-accent">
                  {offer.subtitle}
                </p>
              )}
              <h3 className="font-display text-xl leading-snug text-text-primary">
                {offer.title || '(タイトル未設定)'}
              </h3>
              {offer.description && (
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-text-secondary">
                  {offer.description}
                </p>
              )}
              <div className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-2xl tabular-nums">
                  {formatJPY(offer.price || 0)}
                </span>
                <span className="text-[11px] text-text-tertiary">/ お一人様 税込</span>
              </div>
              <button
                type="button"
                className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-md bg-text-primary text-sm font-medium text-bg"
              >
                リクエストする
              </button>
              <p className="mt-2 text-center text-[10px] text-text-tertiary">
                {offer.approval_mode === 'manual'
                  ? '※ スタッフが確認後に確定します'
                  : '※ 在庫がある場合、即時確定します'}
              </p>
            </div>
          </div>
          <p className="mt-4 text-center text-[10px] text-text-tertiary">
            幅 320px / メール内 CTA からの遷移先カードを再現
          </p>
        </div>
      </div>
    </div>
  );
}
