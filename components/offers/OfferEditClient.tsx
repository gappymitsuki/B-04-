'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { OfferForm } from './OfferForm';
import { emptyOffer, getOfferById } from '@/lib/data/store';
import { TEMPLATE_BY_ID } from '@/lib/data/templates';
import type { Offer } from '@/lib/types/offer';

type Loaded =
  | { kind: 'new'; draft: Omit<Offer, 'id' | 'created_at' | 'updated_at'>; templateName?: string }
  | { kind: 'edit'; offer: Offer }
  | { kind: 'notfound' };

export function OfferEditClient({ offerId }: { offerId: string }) {
  const searchParams = useSearchParams();
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (offerId === 'new') {
      const fromParam = searchParams.get('from') ?? 'blank';
      const draft = emptyOffer();
      let templateName: string | undefined;
      if (fromParam.startsWith('template:')) {
        const tplId = fromParam.slice('template:'.length);
        const tpl = TEMPLATE_BY_ID[tplId];
        if (tpl) {
          templateName = tpl.name;
          draft.title = tpl.name;
          draft.subtitle = tpl.default_subtitle;
          draft.description = tpl.default_description;
          draft.tag_ids = [...tpl.default_tag_ids];
          draft.price = tpl.default_price_min;
        }
      }
      setLoaded({ kind: 'new', draft, templateName });
    } else {
      const o = getOfferById(offerId);
      setLoaded(o ? { kind: 'edit', offer: o } : { kind: 'notfound' });
    }
  }, [offerId, searchParams]);

  if (!loaded) {
    return (
      <div className="mx-auto max-w-[720px]">
        <div className="h-8 w-32 animate-pulse rounded bg-surface-elevated" />
        <div className="mt-6 h-80 animate-pulse rounded-lg border border-border bg-surface" />
      </div>
    );
  }

  if (loaded.kind === 'notfound') {
    return (
      <div className="mx-auto max-w-[720px] py-20 text-center">
        <h1 className="font-display text-2xl">オファーが見つかりません</h1>
        <p className="mt-2 text-sm text-text-secondary">削除されたか、URL が誤っている可能性があります。</p>
        <Link
          href="/admin/offers"
          className="mt-6 inline-flex items-center gap-1 text-sm text-accent"
        >
          <ArrowLeft className="h-4 w-4" />
          一覧に戻る
        </Link>
      </div>
    );
  }

  if (loaded.kind === 'new') {
    return (
      <OfferForm
        mode="new"
        initial={loaded.draft}
        contextLabel={
          loaded.templateName ? `テンプレート: ${loaded.templateName}` : '白紙から作成'
        }
      />
    );
  }

  return <OfferForm mode="edit" offerId={loaded.offer.id} initial={loaded.offer} />;
}
