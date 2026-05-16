'use client';

import { useMemo, useReducer, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, AlertCircle, Image as ImageIcon } from 'lucide-react';
import type {
  ApprovalMode,
  Offer,
  PaymentMode,
} from '@/lib/types/offer';
import { createOffer, updateOffer, type NewOfferInput } from '@/lib/data/store';
import { TagPicker } from './TagPicker';
import { GuestPreviewModal } from './GuestPreviewModal';
import { cn } from '@/lib/utils/cn';

type FormState = NewOfferInput;

type Action =
  | { type: 'set'; field: keyof FormState; value: FormState[keyof FormState] }
  | { type: 'tags'; tag_ids: string[]; custom_tags: string[] }
  | { type: 'subImage'; index: number; value: string };

function reducer(state: FormState, action: Action): FormState {
  switch (action.type) {
    case 'set':
      return { ...state, [action.field]: action.value };
    case 'tags':
      return { ...state, tag_ids: action.tag_ids, custom_tags: action.custom_tags };
    case 'subImage': {
      const next = [...state.sub_image_urls];
      next[action.index] = action.value;
      return { ...state, sub_image_urls: next.filter((s, i) => i <= 2 || s) };
    }
  }
}

type Props =
  | { mode: 'new'; initial: FormState; contextLabel?: string }
  | { mode: 'edit'; initial: Offer; offerId: string; contextLabel?: string };

export function OfferForm(props: Props) {
  const router = useRouter();
  const [state, dispatch] = useReducer(reducer, props.initial as FormState);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<null | 'draft' | 'publish'>(null);

  const subImagesPadded = useMemo(() => {
    const arr = [...state.sub_image_urls];
    while (arr.length < 3) arr.push('');
    return arr.slice(0, 3);
  }, [state.sub_image_urls]);

  function validate(forPublish: boolean): Record<string, string> {
    const next: Record<string, string> = {};
    if (!state.title.trim()) next.title = 'タイトルは必須です';
    if (forPublish) {
      if (state.price <= 0) next.price = '価格は 1 以上にしてください';
      if (state.tag_ids.length === 0)
        next.tag_ids = '最低 1 つタグを設定してください';
      if (state.payment_mode === 'stripe_link' && !state.stripe_payment_link_url?.trim())
        next.stripe_payment_link_url = 'Stripe URL を入力してください';
      if (state.valid_from > state.valid_to)
        next.valid_to = '有効期限は開始日以降にしてください';
    }
    setErrors(next);
    return next;
  }

  function save(action: 'draft' | 'publish') {
    const forPublish = action === 'publish';
    const found = validate(forPublish);
    if (Object.keys(found).length > 0) {
      const firstKey = Object.keys(found)[0];
      if (firstKey)
        document
          .getElementById(`field-${firstKey}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSaving(action);
    const status = forPublish ? 'active' : 'draft';
    if (props.mode === 'new') {
      const created = createOffer({ ...state, status });
      router.push('/admin/offers');
      void created;
    } else {
      updateOffer(props.offerId, { ...state, status });
      router.push('/admin/offers');
    }
  }

  return (
    <div className="mx-auto max-w-[720px] pb-24">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/offers"
          className="inline-flex items-center gap-1.5 text-xs text-text-secondary transition-colors hover:text-text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          オファー一覧に戻る
        </Link>
        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-medium text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
        >
          <Eye className="h-3.5 w-3.5" /> プレビュー
        </button>
      </div>

      <header className="mt-4 border-b border-border pb-6">
        <div className="text-[11px] uppercase tracking-[0.14em] text-text-tertiary">
          {props.mode === 'new' ? '新規オファー' : 'オファー編集'}
          {props.contextLabel && <span className="ml-2 text-accent normal-case tracking-normal">· {props.contextLabel}</span>}
        </div>
        <h1 className="mt-1 font-display text-3xl leading-tight">
          {state.title || '新しいオファーをデザインする'}
        </h1>
      </header>

      <div className="mt-8 space-y-10">
        <Section
          title="1. 基本情報"
          description="ゲスト向けに表示される文言です。タイトルは短く、何が手に入るかを明確に。"
        >
          <Field label="タイトル" required error={errors.title} id="field-title">
            <input
              type="text"
              value={state.title}
              onChange={(e) => dispatch({ type: 'set', field: 'title', value: e.target.value })}
              placeholder="例: 季節の特別懐石プラン"
              className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm"
              aria-invalid={!!errors.title}
            />
          </Field>
          <Field label="サブタイトル" hint="一行のサブコピー。情緒を添える役割。">
            <input
              type="text"
              value={state.subtitle}
              onChange={(e) => dispatch({ type: 'set', field: 'subtitle', value: e.target.value })}
              placeholder="例: 特別な夜を、より特別に"
              className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm"
            />
          </Field>
          <Field label="説明文" hint="2〜4 文程度を推奨。読み終わるのに 10 秒以内。">
            <textarea
              value={state.description}
              onChange={(e) => dispatch({ type: 'set', field: 'description', value: e.target.value })}
              rows={4}
              placeholder="このオファーで何を体験できるかを簡潔に。"
              className="w-full resize-none rounded-md border border-border bg-surface px-3 py-2 text-sm leading-relaxed"
            />
          </Field>
        </Section>

        <Section
          title="2. 画像"
          description="メイン画像 1 枚は必ず設定推奨。MVP では URL 入力のみ(Phase 2 で直接アップロード対応)。"
        >
          <Field label="メイン画像 URL">
            <input
              type="url"
              value={state.main_image_url}
              onChange={(e) =>
                dispatch({ type: 'set', field: 'main_image_url', value: e.target.value })
              }
              placeholder="https://..."
              className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm"
            />
            {state.main_image_url && (
              <ImagePreview url={state.main_image_url} large />
            )}
          </Field>
          <Field label="サブ画像 URL(任意・最大 3 枚)">
            <div className="space-y-2">
              {subImagesPadded.map((url, i) => (
                <div key={i} className="flex items-center gap-3">
                  <input
                    type="url"
                    value={url}
                    onChange={(e) =>
                      dispatch({ type: 'subImage', index: i, value: e.target.value })
                    }
                    placeholder="https://..."
                    className="h-10 flex-1 rounded-md border border-border bg-surface px-3 text-sm"
                  />
                  {url && <ImagePreview url={url} />}
                </div>
              ))}
            </div>
          </Field>
        </Section>

        <Section title="3. 価格と決済">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="価格(税込)" required error={errors.price} id="field-price">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-text-tertiary">¥</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={state.price || ''}
                  onChange={(e) =>
                    dispatch({ type: 'set', field: 'price', value: Number(e.target.value) || 0 })
                  }
                  placeholder="5000"
                  className="h-10 w-full rounded-md border border-border bg-surface pl-7 pr-3 text-sm tabular-nums"
                />
              </div>
            </Field>
            <Field label="通貨">
              <div className="flex h-10 items-center rounded-md border border-border bg-surface-elevated px-3 text-sm text-text-secondary">
                JPY(MVP 固定)
              </div>
            </Field>
          </div>
          <Field label="決済モード">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <RadioCard
                checked={state.payment_mode === 'hotel_side'}
                onChange={() =>
                  dispatch({
                    type: 'set',
                    field: 'payment_mode',
                    value: 'hotel_side' as PaymentMode,
                  })
                }
                title="ホテル側で集金"
                description="チェックイン時または既存の請求書に合算"
              />
              <RadioCard
                checked={state.payment_mode === 'stripe_link'}
                onChange={() =>
                  dispatch({
                    type: 'set',
                    field: 'payment_mode',
                    value: 'stripe_link' as PaymentMode,
                  })
                }
                title="Stripe Payment Link"
                description="事前決済 / リンク先で完結"
              />
            </div>
          </Field>
          {state.payment_mode === 'stripe_link' && (
            <Field
              label="Stripe Payment Link URL"
              required
              error={errors.stripe_payment_link_url}
              id="field-stripe_payment_link_url"
            >
              <input
                type="url"
                value={state.stripe_payment_link_url ?? ''}
                onChange={(e) =>
                  dispatch({
                    type: 'set',
                    field: 'stripe_payment_link_url',
                    value: e.target.value,
                  })
                }
                placeholder="https://buy.stripe.com/..."
                className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm"
              />
            </Field>
          )}
        </Section>

        <Section
          title="4. タグ設定"
          description="このオファーをどんなゲストに提案するか。マッチング精度を決める最重要設定です。"
        >
          {errors.tag_ids && (
            <div
              id="field-tag_ids"
              className="mb-3 flex items-center gap-2 rounded-md border border-danger-soft bg-danger-soft/50 px-3 py-2 text-xs text-danger"
            >
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.tag_ids}
            </div>
          )}
          <TagPicker
            selectedTagIds={state.tag_ids}
            customTags={state.custom_tags}
            onChange={({ tag_ids, custom_tags }) =>
              dispatch({ type: 'tags', tag_ids, custom_tags })
            }
          />
        </Section>

        <Section title="5. 承認モード">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <RadioCard
              checked={state.approval_mode === 'manual'}
              onChange={() =>
                dispatch({
                  type: 'set',
                  field: 'approval_mode',
                  value: 'manual' as ApprovalMode,
                })
              }
              title="手動承認"
              description="申込ごとにスタッフが確認・承諾"
              recommended
            />
            <RadioCard
              checked={state.approval_mode === 'auto'}
              onChange={() =>
                dispatch({
                  type: 'set',
                  field: 'approval_mode',
                  value: 'auto' as ApprovalMode,
                })
              }
              title="自動承認"
              description="在庫上限まで自動で受付確定"
            />
          </div>
        </Section>

        <Section title="6. 在庫上限" description="MVP では合計上限のみ(日別カレンダーは Phase 2)。">
          <Field label="合計在庫数">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={state.inventory_cap}
              onChange={(e) =>
                dispatch({
                  type: 'set',
                  field: 'inventory_cap',
                  value: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="h-10 w-40 rounded-md border border-border bg-surface px-3 text-sm tabular-nums"
            />
          </Field>
        </Section>

        <Section title="7. 有効期間">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="開始日">
              <input
                type="date"
                value={state.valid_from}
                onChange={(e) =>
                  dispatch({ type: 'set', field: 'valid_from', value: e.target.value })
                }
                className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm"
              />
            </Field>
            <Field label="終了日" error={errors.valid_to} id="field-valid_to">
              <input
                type="date"
                value={state.valid_to}
                onChange={(e) =>
                  dispatch({ type: 'set', field: 'valid_to', value: e.target.value })
                }
                className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm"
              />
            </Field>
          </div>
        </Section>
      </div>

      <div className="sticky bottom-0 -mx-4 mt-12 border-t border-border bg-surface/95 px-4 py-4 backdrop-blur md:-mx-10 md:px-10">
        <div className="mx-auto flex max-w-[720px] flex-wrap items-center justify-end gap-2">
          <Link
            href="/admin/offers"
            className="inline-flex h-10 items-center px-3 text-sm text-text-secondary hover:text-text-primary"
          >
            キャンセル
          </Link>
          <button
            type="button"
            onClick={() => save('draft')}
            disabled={!!saving}
            className="inline-flex h-10 items-center rounded-md border border-border bg-surface px-4 text-sm font-medium text-text-primary transition-colors hover:border-border-strong disabled:opacity-50"
          >
            下書き保存
          </button>
          <button
            type="button"
            onClick={() => save('publish')}
            disabled={!!saving}
            className={cn(
              'inline-flex h-10 items-center rounded-md px-5 text-sm font-medium text-white transition-opacity disabled:opacity-50',
              'bg-accent hover:opacity-90',
            )}
          >
            公開する
          </button>
        </div>
      </div>

      {previewOpen && (
        <GuestPreviewModal offer={state} onClose={() => setPreviewOpen(false)} />
      )}
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <header>
        <h2 className="text-base font-semibold text-text-primary">{title}</h2>
        {description && (
          <p className="mt-1 text-xs text-text-secondary">{description}</p>
        )}
      </header>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  required,
  hint,
  error,
  id,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <div id={id}>
      <label className="mb-1.5 flex items-baseline gap-2 text-xs font-medium text-text-primary">
        <span>{label}</span>
        {required && <span className="text-danger">必須</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-[11px] text-text-tertiary">{hint}</p>}
      {error && (
        <p className="mt-1 flex items-center gap-1 text-[11px] text-danger">
          <AlertCircle className="h-3 w-3" /> {error}
        </p>
      )}
    </div>
  );
}

function RadioCard({
  checked,
  onChange,
  title,
  description,
  recommended,
}: {
  checked: boolean;
  onChange: () => void;
  title: string;
  description: string;
  recommended?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={cn(
        'flex items-start gap-3 rounded-md border bg-surface px-4 py-3 text-left transition-all',
        checked ? 'border-accent shadow-[inset_0_0_0_1px_var(--accent)]' : 'border-border hover:border-border-strong',
      )}
      aria-pressed={checked}
    >
      <span
        className={cn(
          'mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border',
          checked ? 'border-accent' : 'border-border-strong',
        )}
      >
        {checked && <span className="h-2 w-2 rounded-full bg-accent" />}
      </span>
      <span className="flex-1">
        <span className="flex items-center gap-2 text-sm font-medium text-text-primary">
          {title}
          {recommended && (
            <span className="rounded-full bg-accent-soft px-1.5 py-0.5 text-[10px] font-normal text-accent">
              推奨
            </span>
          )}
        </span>
        <span className="mt-0.5 block text-xs text-text-secondary">{description}</span>
      </span>
    </button>
  );
}

function ImagePreview({ url, large }: { url: string; large?: boolean }) {
  return (
    <div
      className={cn(
        'mt-2 overflow-hidden rounded-md border border-border bg-surface-elevated',
        large ? 'h-40 w-full' : 'h-10 w-10 flex-shrink-0',
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt=""
        className="h-full w-full object-cover"
        onError={(e) => {
          const el = e.currentTarget as HTMLImageElement;
          el.style.display = 'none';
          el.parentElement?.classList.add('flex', 'items-center', 'justify-center', 'text-text-tertiary');
          const fallback = document.createElement('span');
          fallback.className = 'text-[11px]';
          fallback.textContent = '画像読み込みエラー';
          el.parentElement?.appendChild(fallback);
        }}
      />
    </div>
  );
}

// avoid unused import warning
void ImageIcon;
