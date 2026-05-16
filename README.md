# Gappy Stay — B-04 Offer Builder (MVP)

施設運営者向けの **オファー登録 / 編集 / タグ付け / 在庫管理 / 承認モード設定** ツール。
C-03 マッチングエンジン (タグベースでオファーをパーソナライズソート) の入力側に位置する
管理画面の MVP。

> **MVP の特徴**
> - localStorage のみで永続化(Supabase は Phase 2)
> - 認証なし。`/admin/offers` 配下に直接アクセス可能
> - 日本語のみ・単一施設前提
> - 画像は URL 入力(直接アップロードは Phase 2)

---

## セットアップ

```bash
pnpm install
pnpm dev
```

`http://localhost:3000` → 自動で `/admin/offers` にリダイレクトされます。

その他のコマンド:

```bash
pnpm typecheck   # tsc --noEmit
pnpm build       # 本番ビルド
pnpm start       # ビルド済みを起動
```

Node 22 系を想定。pnpm が無い場合は `npm install -g pnpm` でインストール。

---

## 画面と URL

| URL | 内容 |
| --- | --- |
| `/admin/offers` | オファー一覧(フィルタ・ソート・複製・有効化/無効化) |
| `/admin/offers/new` | テンプレートギャラリー(12 種 4×3) |
| `/admin/offers/new/edit?from=template:<id>` | テンプレートから新規作成 |
| `/admin/offers/new/edit?from=blank` | 白紙から新規作成 |
| `/admin/offers/<offer_id>/edit` | 既存オファーの編集 |

`/admin/offers/[id]/edit` は `id=new` を新規作成シグナルとして許容します。

---

## ディレクトリ構成

```
app/
  layout.tsx                 共通フォント (Inter + Fraunces)
  page.tsx                   → /admin/offers にリダイレクト
  admin/
    layout.tsx               管理画面シェル
    offers/
      page.tsx               一覧
      new/page.tsx           テンプレギャラリー
      [id]/edit/page.tsx     編集 (new も含む)

components/
  admin/                     AdminShell, SideNav
  offers/                    OfferList, OfferForm, TagPicker,
                             TagChip, TemplateGallery, TemplateCard,
                             GuestPreviewModal, OfferStatusBadge,
                             OfferEditClient

lib/
  data/
    tags.ts                  44 タグ定義
    templates.ts             12 テンプレ定義
    store.ts                 localStorage CRUD
    mockMatchCount.ts        タグマッチ数モック
  types/offer.ts             Offer / Tag / Template 型
  utils/cn.ts                Tailwind class merger + formatJPY

styles/globals.css           Tailwind + CSS 変数(色)
```

---

## 受け入れ基準 (Acceptance)

1. `/admin/offers` に直接アクセスして一覧画面が開く
2. 「新規オファー」→ テンプレート 12 種が 4×3 グリッドで表示
3. 「夕食グレードアップ」テンプレをクリック → 編集画面にデフォルト値が入る
4. タイトル / 価格を入力、タグはデフォルトのまま「公開する」 → 一覧に追加される
5. タグを全て外して「公開する」 → エラー表示で公開不可
6. TagPicker で `anniversary` を選択 → チップ横に「12」、上部に「12 名」
7. さらに `couple` を選択 → 上部パネルの数値が変化 (AND 圧縮)
8. 「プレビュー」→ スマホ幅のゲストカードがモーダル表示
9. 「複製」→ 同内容で `(コピー)` 付きの新オファーが作成
10. ブラウザリロード → 作成したオファーが残る (localStorage)

---

## デザイン方針

- 配色: warm white (#FAFAF9) + シャンパンゴールド (#B8945F) のアクセント最小限
- フォント: Inter (本文) + Fraunces (大見出しのみ)
- 角丸: 控えめ(カード 8px / ボタン 6px / チップ 999px)
- アクセント色の使い所: プライマリ CTA / 選択中タグ / アクティブナビ / マッチゲスト数アイコン
- bootstrap 風 / Material 風を避け、ラグジュアリー旅館の運営者に出して恥ずかしくない品位を目指す

---

## Phase 2 TODO

- [ ] **Supabase 統合**(DB / Auth / Storage / RLS)
- [ ] **画像アップロード**(現状は URL 入力のみ)
- [ ] **多言語タブ**(`title` などを `Record<locale, string>` 化)
- [ ] **在庫の日付別カレンダー**(現状は合計上限のみ)
- [ ] **Stripe Payment Link 検証**(現状は URL 保存のみ)
- [ ] **承認モードの実動作**(申込フロー全体)
- [ ] **多施設対応**(現状は単一施設ハードコード)
- [ ] **C-03 マッチングエンジンとの結線**(現状はマッチ数モック)
- [ ] **オファー単位の権限管理 / 監査ログ**
- [ ] **shadcn/ui の本格導入**(現状はネイティブで構築)
- [ ] **Tailwind v4 への移行**(MVP は安定優先で v3)

---

## 設計上の重要ポイント

### TagPicker のリアルタイムマッチ数表示

`components/offers/TagPicker.tsx` の `MatchSummary` がタグ選択変更時に
`lib/data/mockMatchCount.ts:getMockMatchCount` を呼び出してリアルタイム更新します。
0 名のときは赤い警告状態に切り替わり、タグ見直しを促します。

これが B-04 体験の核です。C-03 接続後はモックを実 API 呼び出しに差し替えるだけで
同じ UX が成立する設計になっています(`mockMatchCount.ts` の関数シグネチャを維持)。

### 食事関連タグ(dietary)

「ハード制約」バッジで明示。Phase 2 のマッチングエンジン側で、
これらのタグを持つオファーは該当ゲストにのみ表示する絶対制約として扱います。

### localStorage キー

`gappy_offers_v1` 単一キーに全オファーを JSON 配列で保存。
Phase 2 で Supabase に移行する際は、このデータをエクスポートして移行可能。
