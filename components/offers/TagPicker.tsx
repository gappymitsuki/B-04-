'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, AlertTriangle, Users, X, Plus } from 'lucide-react';
import {
  TAGS,
  TAG_CATEGORY_DESCRIPTIONS,
  TAG_CATEGORY_LABELS,
  TAG_CATEGORY_ORDER,
} from '@/lib/data/tags';
import {
  getMockMatchCount,
  getSingleTagMatchCount,
  TOTAL_GUEST_POOL,
} from '@/lib/data/mockMatchCount';
import type { TagCategory } from '@/lib/types/offer';
import { cn } from '@/lib/utils/cn';
import { TagChip } from './TagChip';

type Props = {
  selectedTagIds: string[];
  customTags: string[];
  onChange: (next: { tag_ids: string[]; custom_tags: string[] }) => void;
};

export function TagPicker({ selectedTagIds, customTags, onChange }: Props) {
  const [collapsed, setCollapsed] = useState<Record<TagCategory, boolean>>({
    purpose: false,
    interest: false,
    composition: false,
    dietary: false,
    timing: false,
    region: false,
  });
  const [customInput, setCustomInput] = useState('');

  const matchCount = useMemo(() => getMockMatchCount(selectedTagIds), [selectedTagIds]);
  const matchPct = Math.round((matchCount / TOTAL_GUEST_POOL) * 100);

  const groupedByCategory = useMemo(() => {
    const map: Record<TagCategory, typeof TAGS> = {
      purpose: [],
      interest: [],
      composition: [],
      dietary: [],
      timing: [],
      region: [],
    };
    for (const tag of TAGS) map[tag.category].push(tag);
    return map;
  }, []);

  function toggleTag(id: string) {
    const next = selectedTagIds.includes(id)
      ? selectedTagIds.filter((t) => t !== id)
      : [...selectedTagIds, id];
    onChange({ tag_ids: next, custom_tags: customTags });
  }

  function addCustomTag() {
    const v = customInput.trim();
    if (!v || customTags.includes(v)) {
      setCustomInput('');
      return;
    }
    onChange({ tag_ids: selectedTagIds, custom_tags: [...customTags, v] });
    setCustomInput('');
  }

  function removeCustomTag(value: string) {
    onChange({
      tag_ids: selectedTagIds,
      custom_tags: customTags.filter((t) => t !== value),
    });
  }

  return (
    <div className="space-y-6">
      <MatchSummary count={matchCount} pct={matchPct} totalPool={TOTAL_GUEST_POOL} />

      <div className="space-y-4">
        {TAG_CATEGORY_ORDER.map((cat) => {
          const tags = groupedByCategory[cat];
          const selectedInCat = tags.filter((t) => selectedTagIds.includes(t.id)).length;
          const isDietary = cat === 'dietary';
          const isCollapsed = collapsed[cat];
          return (
            <section
              key={cat}
              className="overflow-hidden rounded-lg border border-border bg-surface"
            >
              <button
                type="button"
                onClick={() => setCollapsed((c) => ({ ...c, [cat]: !c[cat] }))}
                className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-surface-elevated"
                aria-expanded={!isCollapsed}
              >
                <div className="flex items-center gap-3">
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 text-text-tertiary transition-transform duration-200',
                      isCollapsed && '-rotate-90',
                    )}
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-text-primary">
                      {TAG_CATEGORY_LABELS[cat]}
                    </h3>
                    <p className="text-xs text-text-secondary">
                      {TAG_CATEGORY_DESCRIPTIONS[cat]}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isDietary && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-[10px] font-medium text-warning">
                      <AlertTriangle className="h-3 w-3" /> ハード制約
                    </span>
                  )}
                  <span
                    className={cn(
                      'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-medium tabular-nums',
                      selectedInCat > 0
                        ? 'bg-accent-soft text-accent'
                        : 'bg-surface-elevated text-text-tertiary',
                    )}
                  >
                    {selectedInCat}
                  </span>
                </div>
              </button>

              {!isCollapsed && (
                <div className="border-t border-border px-4 py-4">
                  {isDietary && (
                    <p className="mb-3 text-[11px] text-warning">
                      ⚠️ 食事関連タグはマッチング時に絶対除外として動作します。指定したゲストにのみ表示されます。
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <TagChip
                        key={tag.id}
                        tag={tag}
                        selected={selectedTagIds.includes(tag.id)}
                        matchCount={getSingleTagMatchCount(tag.id)}
                        onToggle={toggleTag}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })}

        <section className="rounded-lg border border-dashed border-border bg-surface px-4 py-4">
          <div className="mb-2 flex items-baseline justify-between">
            <h3 className="text-sm font-semibold">カスタムタグ</h3>
            <span className="text-[11px] text-text-tertiary">
              施設固有の任意タグ(マッチング対象外・整理用)
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {customTags.map((t) => (
              <span
                key={t}
                className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-surface-elevated px-3 text-xs"
              >
                {t}
                <button
                  type="button"
                  onClick={() => removeCustomTag(t)}
                  className="rounded-full text-text-tertiary hover:text-text-primary"
                  aria-label={`${t} を削除`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addCustomTag();
              }}
              className="inline-flex h-7 items-center overflow-hidden rounded-full border border-border focus-within:border-border-strong"
            >
              <input
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="例: 春限定"
                className="h-full w-32 bg-transparent px-3 text-xs outline-none placeholder:text-text-tertiary"
                style={{ boxShadow: 'none' }}
              />
              <button
                type="submit"
                className="flex h-full items-center justify-center px-2 text-text-tertiary hover:text-accent"
                aria-label="追加"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}

function MatchSummary({
  count,
  pct,
  totalPool,
}: {
  count: number;
  pct: number;
  totalPool: number;
}) {
  const isEmpty = count === 0;
  return (
    <div
      className={cn(
        'sticky top-14 z-10 -mx-1 rounded-lg border bg-surface px-5 py-4 shadow-sm transition-colors',
        isEmpty ? 'border-danger-soft bg-danger-soft/40' : 'border-border',
      )}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-text-tertiary">
            <Users className="h-3.5 w-3.5 text-accent" />
            現在のタグ構成でマッチするゲスト
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={cn(
                'font-display text-4xl leading-none tabular-nums',
                isEmpty ? 'text-danger' : 'text-text-primary',
              )}
            >
              {count}
            </span>
            <span className="text-sm text-text-secondary">名</span>
            {!isEmpty && (
              <span className="ml-1 text-xs text-text-tertiary">
                / 直近 {totalPool} 名中 ({pct}%)
              </span>
            )}
          </div>
        </div>
        {isEmpty ? (
          <p className="max-w-xs text-xs text-danger">
            マッチするゲストがいません。タグを見直してください。
          </p>
        ) : (
          <p className="max-w-xs text-xs text-text-secondary">
            このオファーが提案される推定ゲスト数です。タグを追加・削除するとリアルタイムで更新されます。
          </p>
        )}
      </div>
    </div>
  );
}
