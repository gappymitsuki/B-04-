'use client';

import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';
import { TEMPLATES } from '@/lib/data/templates';
import { TemplateCard } from './TemplateCard';

export function TemplateGallery() {
  return (
    <div className="mx-auto max-w-[1280px]">
      <Link
        href="/admin/offers"
        className="inline-flex items-center gap-1.5 text-xs text-text-secondary transition-colors hover:text-text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        オファー一覧に戻る
      </Link>

      <header className="mt-4 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-6">
        <div>
          <h1 className="font-display text-3xl leading-tight">
            テンプレートから始める
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-text-secondary">
            よく使われる 12 種のテンプレートをご用意しました。最も近いものを選んでカスタマイズしてください。
            タグや価格は後から自由に変更できます。
          </p>
        </div>
        <Link
          href="/admin/offers/new/edit?from=blank"
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-medium text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
        >
          <FileText className="h-3.5 w-3.5" />
          白紙から作成
        </Link>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {TEMPLATES.map((t) => (
          <TemplateCard key={t.id} template={t} />
        ))}
      </div>
    </div>
  );
}
