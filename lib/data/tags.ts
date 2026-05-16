import type { Tag, TagCategory } from '@/lib/types/offer';

export const TAGS: Tag[] = [
  // === A: 滞在目的 (8) ===
  { id: 'anniversary', label: '記念日', category: 'purpose' },
  { id: 'birthday', label: '誕生日', category: 'purpose' },
  { id: 'honeymoon', label: 'ハネムーン', category: 'purpose' },
  { id: 'business', label: 'ビジネス', category: 'purpose' },
  { id: 'family-vacation', label: '家族旅行', category: 'purpose' },
  { id: 'solo-relaxation', label: '一人静養', category: 'purpose' },
  { id: 'friends-group', label: '友人グループ', category: 'purpose' },
  { id: 'romantic', label: 'ロマンチック', category: 'purpose' },

  // === B: 興味関心 (10) ===
  { id: 'food-focused', label: '食重視', category: 'interest' },
  { id: 'sake', label: '日本酒', category: 'interest' },
  { id: 'tea-ceremony', label: '茶道', category: 'interest' },
  { id: 'cultural-experience', label: '文化体験', category: 'interest' },
  { id: 'spa-onsen', label: 'スパ・温泉', category: 'interest' },
  { id: 'nature-hiking', label: '自然・ハイキング', category: 'interest' },
  { id: 'photography', label: '写真', category: 'interest' },
  { id: 'art', label: 'アート', category: 'interest' },
  { id: 'shopping', label: 'ショッピング', category: 'interest' },
  { id: 'wellness', label: 'ウェルネス', category: 'interest' },

  // === C: グループ構成 (6) ===
  { id: 'couple', label: 'カップル', category: 'composition' },
  { id: 'family-with-kids', label: '家族(子連れ)', category: 'composition' },
  { id: 'family-adult', label: '家族(大人のみ)', category: 'composition' },
  { id: 'solo', label: 'お一人様', category: 'composition' },
  { id: 'friends-group-comp', label: '友人同士', category: 'composition' },
  { id: 'business-team', label: 'ビジネスチーム', category: 'composition' },

  // === D: 食事関連 (7・ハード制約) ===
  { id: 'vegan-friendly', label: 'ヴィーガン対応', category: 'dietary' },
  { id: 'vegetarian-friendly', label: 'ベジタリアン対応', category: 'dietary' },
  { id: 'halal-friendly', label: 'ハラル対応', category: 'dietary' },
  { id: 'gluten-free-friendly', label: 'グルテンフリー対応', category: 'dietary' },
  { id: 'allergy-safe-nuts', label: 'ナッツ不使用', category: 'dietary' },
  { id: 'allergy-safe-seafood', label: '海産物不使用', category: 'dietary' },
  { id: 'allergy-safe-dairy', label: '乳製品不使用', category: 'dietary' },

  // === E: 時間帯 (6) ===
  { id: 'early-arrival-friendly', label: '早朝到着対応', category: 'timing' },
  { id: 'late-arrival-friendly', label: '夜遅め到着対応', category: 'timing' },
  { id: 'breakfast', label: '朝食帯', category: 'timing' },
  { id: 'lunch', label: '昼食帯', category: 'timing' },
  { id: 'dinner', label: '夕食帯', category: 'timing' },
  { id: 'late-dinner', label: '遅い夕食帯', category: 'timing' },

  // === F: 言語・地域 (7) ===
  { id: 'jp-domestic', label: '国内ゲスト', category: 'region' },
  { id: 'asia-cn', label: '中国圏', category: 'region' },
  { id: 'asia-kr', label: '韓国圏', category: 'region' },
  { id: 'asia-tw', label: '台湾圏', category: 'region' },
  { id: 'western-en', label: '英語圏', category: 'region' },
  { id: 'western-eu', label: '欧州圏', category: 'region' },
  { id: 'mena', label: '中東圏', category: 'region' },
];

export const TAG_CATEGORY_LABELS: Record<TagCategory, string> = {
  purpose: '滞在目的',
  interest: '興味関心',
  composition: 'グループ構成',
  dietary: '食事関連',
  timing: '時間帯',
  region: '言語・地域',
};

export const TAG_CATEGORY_DESCRIPTIONS: Record<TagCategory, string> = {
  purpose: 'ゲストの旅行の動機・テーマ',
  interest: '滞在中に楽しみたいこと',
  composition: '一緒に来るメンバー',
  dietary: '食事制限・アレルギー(ハード制約として動作)',
  timing: '提供可能な時間帯',
  region: 'ゲストの国籍・言語圏',
};

export const TAG_CATEGORY_ORDER: TagCategory[] = [
  'purpose',
  'interest',
  'composition',
  'dietary',
  'timing',
  'region',
];

export const TAG_BY_ID: Record<string, Tag> = Object.fromEntries(
  TAGS.map((t) => [t.id, t]),
);
