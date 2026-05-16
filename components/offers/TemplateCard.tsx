'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { OfferTemplate } from '@/lib/types/offer';

export function TemplateCard({ template }: { template: OfferTemplate }) {
  return (
    <Link
      href={`/admin/offers/new/edit?from=template:${template.id}`}
      className="group flex h-full flex-col rounded-lg border border-border bg-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-sm"
    >
      <div className="mb-4 flex items-start justify-between">
        <span className="text-3xl leading-none" aria-hidden>
          {template.emoji}
        </span>
        <span className="text-[10px] uppercase tracking-wider text-text-tertiary">
          {template.category_label}
        </span>
      </div>
      <h3 className="font-display text-lg leading-snug text-text-primary">{template.name}</h3>
      <p className="mt-1 text-xs leading-relaxed text-text-secondary">
        {template.description_short}
      </p>
      <div className="mt-auto pt-5">
        <div className="text-[11px] text-text-tertiary">
          目安:{' '}
          <span className="tabular-nums">
            ¥{template.default_price_min.toLocaleString('ja-JP')} – ¥
            {template.default_price_max.toLocaleString('ja-JP')}
          </span>
        </div>
        <div className="mt-3 flex items-center gap-1 text-xs font-medium text-accent transition-transform duration-200 group-hover:translate-x-0.5">
          このテンプレで作る
          <ArrowRight className="h-3.5 w-3.5" />
        </div>
      </div>
    </Link>
  );
}
