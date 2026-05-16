const SINGLE_TAG_MATCH: Record<string, number> = {
  // 滞在目的
  anniversary: 12,
  birthday: 8,
  honeymoon: 5,
  business: 18,
  'family-vacation': 14,
  'solo-relaxation': 6,
  'friends-group': 9,
  romantic: 7,
  // 興味関心
  'food-focused': 22,
  sake: 11,
  'tea-ceremony': 4,
  'cultural-experience': 16,
  'spa-onsen': 19,
  'nature-hiking': 8,
  photography: 5,
  art: 6,
  shopping: 13,
  wellness: 10,
  // グループ構成
  couple: 24,
  'family-with-kids': 11,
  'family-adult': 7,
  solo: 9,
  'friends-group-comp': 6,
  'business-team': 4,
  // 食事関連
  'vegan-friendly': 3,
  'vegetarian-friendly': 5,
  'halal-friendly': 2,
  'gluten-free-friendly': 4,
  'allergy-safe-nuts': 3,
  'allergy-safe-seafood': 2,
  'allergy-safe-dairy': 4,
  // 時間帯
  'early-arrival-friendly': 7,
  'late-arrival-friendly': 12,
  breakfast: 28,
  lunch: 6,
  dinner: 26,
  'late-dinner': 8,
  // 言語・地域
  'jp-domestic': 17,
  'asia-cn': 14,
  'asia-kr': 9,
  'asia-tw': 7,
  'western-en': 13,
  'western-eu': 6,
  mena: 3,
};

export function getMockMatchCount(tagIds: string[]): number {
  if (tagIds.length === 0) return 0;
  if (tagIds.length === 1) return SINGLE_TAG_MATCH[tagIds[0]] ?? 0;
  const counts = tagIds.map((id) => SINGLE_TAG_MATCH[id] ?? 0);
  const min = Math.min(...counts);
  return Math.max(1, Math.floor(min * (0.3 + tagIds.length * 0.1)));
}

export function getSingleTagMatchCount(tagId: string): number {
  return SINGLE_TAG_MATCH[tagId] ?? 0;
}

export const TOTAL_GUEST_POOL = 142;
