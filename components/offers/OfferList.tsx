'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  MoreHorizontal,
  Copy,
  PauseCircle,
  PlayCircle,
  Trash2,
  Pencil,
  Search,
} from 'lucide-react';
import {
  duplicateOffer,
  getAllOffers,
  getStubStats,
  setOfferStatus,
  deleteOffer,
} from '@/lib/data/store';
import type { Offer, OfferStatus } from '@/lib/types/offer';
import { TAG_BY_ID } from '@/lib/data/tags';
import { TEMPLATE_BY_ID } from '@/lib/data/templates';
import { OfferStatusBadge } from './OfferStatusBadge';
import { formatJPY, cn } from '@/lib/utils/cn';

type SortKey = 'updated' | 'price-asc' | 'price-desc' | 'requests';

export function OfferList() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [mounted, setMounted] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | OfferStatus>('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortKey>('updated');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  function reload() {
    setOffers(getAllOffers());
  }

  useEffect(() => {
    reload();
    setMounted(true);
  }, []);

  useEffect(() => {
    function onClick() {
      setOpenMenuId(null);
    }
    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, []);

  const visible = useMemo(() => {
    let list = offers;
    if (filterStatus !== 'all') list = list.filter((o) => o.status === filterStatus);
    if (search.trim()) {
      const s = search.trim().toLowerCase();
      list = list.filter(
        (o) =>
          o.title.toLowerCase().includes(s) ||
          o.subtitle.toLowerCase().includes(s) ||
          o.tag_ids.some((id) => TAG_BY_ID[id]?.label.toLowerCase().includes(s)),
      );
    }
    list = [...list];
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'requests')
      list.sort((a, b) => getStubStats(b.id).requests - getStubStats(a.id).requests);
    return list;
  }, [offers, filterStatus, search, sort]);

  function handleDuplicate(id: string) {
    duplicateOffer(id);
    reload();
  }
  function handleToggleStatus(o: Offer) {
    setOfferStatus(o.id, o.status === 'active' ? 'paused' : 'active');
    reload();
  }
  function handleDelete(id: string) {
    if (confirm('このオファーを削除しますか?')) {
      deleteOffer(id);
      reload();
    }
  }

  if (!mounted) {
    return (
      <div className="mx-auto max-w-[1280px]">
        <ListHeader />
        <div className="mt-8 h-40 animate-pulse rounded-lg border border-border bg-surface" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px]">
      <ListHeader />

      {offers.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-tertiary" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="タイトル・タグで検索"
              className="h-9 w-56 rounded-md border border-border bg-bg pl-8 pr-3 text-xs"
            />
          </div>
          <FilterSelect
            label="ステータス"
            value={filterStatus}
            onChange={(v) => setFilterStatus(v as 'all' | OfferStatus)}
            options={[
              { value: 'all', label: 'すべて' },
              { value: 'active', label: '公開中' },
              { value: 'draft', label: '下書き' },
              { value: 'paused', label: '一時停止' },
              { value: 'archived', label: 'アーカイブ' },
            ]}
          />
          <FilterSelect
            label="並び替え"
            value={sort}
            onChange={(v) => setSort(v as SortKey)}
            options={[
              { value: 'updated', label: '最終更新順' },
              { value: 'price-desc', label: '価格 高い順' },
              { value: 'price-asc', label: '価格 安い順' },
              { value: 'requests', label: '申込数順' },
            ]}
          />
          <span className="ml-auto text-xs tabular-nums text-text-tertiary">
            {visible.length} / {offers.length} 件
          </span>
        </div>
      )}

      <div className="mt-6">
        {offers.length === 0 ? (
          <EmptyState />
        ) : visible.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-surface p-12 text-center text-sm text-text-secondary">
            条件に一致するオファーがありません
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-surface">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-surface-elevated text-left text-[11px] uppercase tracking-wider text-text-tertiary">
                <tr>
                  <th className="px-4 py-3 font-medium">オファー</th>
                  <th className="px-4 py-3 font-medium">タグ</th>
                  <th className="px-4 py-3 text-right font-medium">価格</th>
                  <th className="px-4 py-3 font-medium">ステータス</th>
                  <th className="px-4 py-3 text-right font-medium">申込 (30日)</th>
                  <th className="px-4 py-3 text-right font-medium">CVR</th>
                  <th className="w-12 px-2 py-3" />
                </tr>
              </thead>
              <tbody>
                {visible.map((o) => {
                  const stats = getStubStats(o.id);
                  const visibleTags = o.tag_ids.slice(0, 3);
                  const overflow = o.tag_ids.length - visibleTags.length;
                  return (
                    <tr
                      key={o.id}
                      className="group border-b border-border last:border-0 transition-colors hover:bg-surface-elevated"
                    >
                      <td className="px-4 py-4">
                        <Link
                          href={`/admin/offers/${o.id}/edit`}
                          className="flex items-center gap-3"
                        >
                          <OfferThumb offer={o} />
                          <div className="min-w-0">
                            <div className="truncate font-medium text-text-primary group-hover:text-accent">
                              {o.title || '(無題)'}
                            </div>
                            {o.subtitle && (
                              <div className="truncate text-xs text-text-secondary">
                                {o.subtitle}
                              </div>
                            )}
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap items-center gap-1">
                          {visibleTags.map((id) => {
                            const t = TAG_BY_ID[id];
                            if (!t) return null;
                            return (
                              <span
                                key={id}
                                className="rounded-full bg-surface-elevated px-2 py-0.5 text-[11px] text-text-secondary"
                              >
                                {t.label}
                              </span>
                            );
                          })}
                          {overflow > 0 && (
                            <span className="text-[11px] text-text-tertiary">
                              +{overflow}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right tabular-nums">
                        {formatJPY(o.price)}
                      </td>
                      <td className="px-4 py-4">
                        <OfferStatusBadge status={o.status} />
                      </td>
                      <td className="px-4 py-4 text-right tabular-nums text-text-secondary">
                        {stats.requests}
                      </td>
                      <td className="px-4 py-4 text-right tabular-nums text-text-secondary">
                        {stats.cvr.toFixed(1)}%
                      </td>
                      <td className="px-2 py-4 text-right">
                        <RowMenu
                          open={openMenuId === o.id}
                          onOpen={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === o.id ? null : o.id);
                          }}
                          offer={o}
                          onDuplicate={() => handleDuplicate(o.id)}
                          onToggle={() => handleToggleStatus(o)}
                          onDelete={() => handleDelete(o.id)}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function ListHeader() {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-3xl leading-tight">オファー</h1>
        <p className="mt-1 text-sm text-text-secondary">
          ゲストへ提案するオファーを作成・管理します。タグ設計がパーソナライズ精度を決めます。
        </p>
      </div>
      <Link
        href="/admin/offers/new"
        className="inline-flex h-10 items-center gap-2 rounded-md bg-text-primary px-4 text-sm font-medium text-bg transition-opacity hover:opacity-90"
      >
        <Plus className="h-4 w-4" />
        新規オファー
      </Link>
    </header>
  );
}

function EmptyState() {
  return (
    <div className="rounded-lg border border-dashed border-border bg-surface px-6 py-16 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-2xl">
        ✨
      </div>
      <h2 className="font-display text-xl">まだオファーがありません</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
        テンプレートから作成すると、推奨タグや説明文があらかじめ入力された状態で始められます。
      </p>
      <Link
        href="/admin/offers/new"
        className="mt-6 inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
      >
        <Plus className="h-4 w-4" />
        テンプレートから作成
      </Link>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="flex items-center gap-2 text-xs text-text-secondary">
      <span className="text-text-tertiary">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-md border border-border bg-bg px-2 text-xs"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function OfferThumb({ offer }: { offer: Offer }) {
  const fallbackEmoji =
    Object.values(TEMPLATE_BY_ID).find((t) =>
      offer.tag_ids.some((id) => t.default_tag_ids.includes(id)),
    )?.emoji ?? '✨';
  if (offer.main_image_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={offer.main_image_url}
        alt=""
        className="h-10 w-10 flex-shrink-0 rounded-md object-cover"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = 'none';
        }}
      />
    );
  }
  return (
    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-surface-elevated text-lg">
      {fallbackEmoji}
    </div>
  );
}

function RowMenu({
  open,
  onOpen,
  offer,
  onDuplicate,
  onToggle,
  onDelete,
}: {
  open: boolean;
  onOpen: (e: React.MouseEvent) => void;
  offer: Offer;
  onDuplicate: () => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="menu"
        aria-expanded={open}
        className="rounded p-1.5 text-text-tertiary transition-colors hover:bg-surface-elevated hover:text-text-primary"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open && (
        <div
          role="menu"
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 z-30 mt-1 w-44 overflow-hidden rounded-md border border-border bg-surface py-1 text-left text-xs shadow-lg animate-fade-up"
        >
          <Link
            href={`/admin/offers/${offer.id}/edit`}
            className="flex items-center gap-2 px-3 py-2 text-text-primary hover:bg-surface-elevated"
          >
            <Pencil className="h-3.5 w-3.5" /> 編集
          </Link>
          <button
            type="button"
            className="flex w-full items-center gap-2 px-3 py-2 text-text-primary hover:bg-surface-elevated"
            onClick={onDuplicate}
          >
            <Copy className="h-3.5 w-3.5" /> 複製
          </button>
          <button
            type="button"
            className="flex w-full items-center gap-2 px-3 py-2 text-text-primary hover:bg-surface-elevated"
            onClick={onToggle}
          >
            {offer.status === 'active' ? (
              <>
                <PauseCircle className="h-3.5 w-3.5" /> 一時停止
              </>
            ) : (
              <>
                <PlayCircle className="h-3.5 w-3.5" /> 公開する
              </>
            )}
          </button>
          <div className="my-1 border-t border-border" />
          <button
            type="button"
            className={cn(
              'flex w-full items-center gap-2 px-3 py-2 text-danger hover:bg-danger-soft',
            )}
            onClick={onDelete}
          >
            <Trash2 className="h-3.5 w-3.5" /> 削除
          </button>
        </div>
      )}
    </div>
  );
}
